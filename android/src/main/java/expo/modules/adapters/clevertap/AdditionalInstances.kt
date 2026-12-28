package expo.modules.adapters.clevertap

import android.app.Application
import android.content.Context
import android.content.pm.PackageManager
import android.util.Log
import com.clevertap.android.sdk.CleverTapInstanceConfig
import com.clevertap.android.sdk.cryption.EncryptionLevel
import com.clevertap.react.CleverTapRnAPI
import org.json.JSONArray
import org.json.JSONObject

/**
 * Turns the `additionalInstances` written by the config plugin into launch configs for
 * CleverTapRnAPI.initReactNativeIntegration. The plugin validates the list at prebuild, so a
 * bad entry here means a hand-edited manifest; it is logged and skipped, never thrown.
 *
 * Launch configs exist from clevertap-react-native 4.4.0. They are looked up by reflection so
 * the plugin still compiles against older versions, where the extra accounts are skipped.
 */
object AdditionalInstances {

    private const val TAG = "CleverTapExpo"
    private const val METADATA_KEY = "expo.modules.clevertap.ADDITIONAL_INSTANCES"
    private const val LAUNCH_CONFIG_CLASS = "com.clevertap.react.CleverTapLaunchConfig"

    private class LaunchAccount(val config: CleverTapInstanceConfig, val cleverTapId: String?)

    /**
     * Initializes the React Native integration, passing the additional instances as launch
     * configs when the installed clevertap-react-native supports them.
     */
    fun initReactNativeIntegration(application: Application) {
        val accounts = launchAccounts(application)
        if (accounts.isEmpty()) {
            CleverTapRnAPI.initReactNativeIntegration(application)
            return
        }

        val launchConfigs = try {
            val constructor = Class.forName(LAUNCH_CONFIG_CLASS)
                .getConstructor(CleverTapInstanceConfig::class.java, String::class.java)
            val initWithLaunchConfigs = CleverTapRnAPI::class.java
                .getMethod("initReactNativeIntegration", Context::class.java, List::class.java)
            initWithLaunchConfigs to accounts.map { constructor.newInstance(it.config, it.cleverTapId) }
        } catch (e: ReflectiveOperationException) {
            Log.w(TAG, "additionalInstances need clevertap-react-native 4.4.0 or later, " +
                "only the default account is created", e)
            null
        }

        if (launchConfigs == null) {
            CleverTapRnAPI.initReactNativeIntegration(application)
            return
        }
        val (initWithLaunchConfigs, configs) = launchConfigs
        try {
            initWithLaunchConfigs.invoke(null, application, configs)
        } catch (t: Throwable) {
            // Never let launch configs crash app start. The one-argument call is safe to repeat.
            Log.w(TAG, "Unable to create additional instances, only the default account is created", t)
            CleverTapRnAPI.initReactNativeIntegration(application)
        }
    }

    private fun launchAccounts(application: Application): List<LaunchAccount> {
        val json = readMetadata(application) ?: return emptyList()
        val entries = try {
            JSONArray(json)
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to parse $METADATA_KEY, no additional instances created", t)
            return emptyList()
        }
        return (0 until entries.length()).mapNotNull { index ->
            try {
                createAccount(application, entries.getJSONObject(index))
            } catch (t: Throwable) {
                Log.w(TAG, "Skipping additional instance at index $index", t)
                null
            }
        }
    }

    private fun readMetadata(application: Application): String? = try {
        application.packageManager
            .getApplicationInfo(application.packageName, PackageManager.GET_META_DATA)
            .metaData
            ?.getString(METADATA_KEY)
    } catch (t: Throwable) {
        Log.w(TAG, "Unable to read $METADATA_KEY", t)
        null
    }

    private fun createAccount(application: Application, entry: JSONObject): LaunchAccount? {
        val accountId = entry.getString("accountId")
        val accountToken = entry.getString("accountToken")

        // A custom ID is only known once the app has handed it over with setLaunchCleverTapId.
        // Until then the account is not created at launch; the app creates it from JS.
        val useCustomCleverTapId = entry.optBoolean("useCustomCleverTapId", false)
        val cleverTapId = if (useCustomCleverTapId) LaunchCleverTapIds.get(application, accountId) else null
        if (useCustomCleverTapId && cleverTapId == null) {
            Log.i(TAG, "No CleverTap ID saved for '$accountId' yet, not creating it at launch. " +
                "Call setLaunchCleverTapId and create it from JS with createInstance for this run")
            return null
        }

        val region = entry.optStringOrNull("accountRegion")
        val config = CleverTapInstanceConfig.createInstance(application, accountId, accountToken, region)
            ?: return null

        entry.optStringOrNull("proxyDomain")?.let { config.setProxyDomain(it) }
        entry.optStringOrNull("spikyProxyDomain")?.let { config.setSpikyProxyDomain(it) }
        entry.optStringOrNull("handshakeDomain")?.let { config.setCustomHandshakeDomain(it) }
        entry.optJSONArray("identityKeys")?.let { keys ->
            val identityKeys = Array(keys.length()) { keys.getString(it) }
            if (identityKeys.isNotEmpty()) {
                config.setIdentityKeys(*identityKeys)
            }
        }
        if (entry.has("logLevel")) {
            config.setDebugLevel(entry.getInt("logLevel"))
        }
        if (entry.has("analyticsOnly")) {
            config.setAnalyticsOnly(entry.getBoolean("analyticsOnly"))
        }
        if (entry.has("enablePersonalization")) {
            config.enablePersonalization(entry.getBoolean("enablePersonalization"))
        }
        if (entry.has("disableAppLaunchedEvent")) {
            config.setDisableAppLaunchedEvent(entry.getBoolean("disableAppLaunchedEvent"))
        }
        if (entry.has("encryptionLevel")) {
            config.setEncryptionLevel(EncryptionLevel.fromInt(entry.getInt("encryptionLevel")))
        }
        if (entry.has("encryptionInTransit")) {
            config.setEncryptionInTransit(entry.getBoolean("encryptionInTransit"))
        }
        if (entry.has("useGoogleAdId")) {
            config.useGoogleAdId(entry.getBoolean("useGoogleAdId"))
        }
        if (entry.has("backgroundSync")) {
            config.setBackgroundSync(entry.getBoolean("backgroundSync"))
        }
        if (useCustomCleverTapId) {
            config.setEnableCustomCleverTapId(true)
        }
        return LaunchAccount(config, cleverTapId)
    }

    private fun JSONObject.optStringOrNull(key: String): String? =
        if (has(key) && !isNull(key)) getString(key).takeIf { it.isNotBlank() } else null
}
