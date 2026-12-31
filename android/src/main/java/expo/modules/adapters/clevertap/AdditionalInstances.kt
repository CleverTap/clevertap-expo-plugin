package expo.modules.adapters.clevertap

import android.app.Application
import android.content.Context
import android.content.pm.PackageManager
import android.util.Log
import com.clevertap.android.sdk.CleverTapAPI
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
    private const val LISTENER_PROXY_CLASS = "com.clevertap.react.CleverTapListenerProxy"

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

    /**
     * Creates the `useCustomCleverTapId` account [accountId] now, from its app.json entry and the
     * ID saved with setLaunchCleverTapId, so JS needs no second config for the first run.
     * Call on the main thread, like every instance creation in clevertap-react-native.
     * Returns true when the account exists after the call.
     */
    fun createCustomIdAccount(context: Context, accountId: String): Boolean {
        val application = context.applicationContext as? Application ?: return false
        val entry = customIdEntry(application, accountId) ?: return false
        try {
            Class.forName(LAUNCH_CONFIG_CLASS)
        } catch (e: ClassNotFoundException) {
            Log.w(TAG, "additionalInstances need clevertap-react-native 4.4.0 or later, '$accountId' is not created")
            return false
        }
        return try {
            val account = createAccount(application, entry)
            // Also called when the account exists: the SDK then returns it as it is, and only
            // moves an account that is on an error ID to the valid one.
            val instance = account?.let { CleverTapAPI.instanceWithConfig(application, it.config, it.cleverTapId) }
            if (instance == null) {
                Log.w(TAG, "Unable to create '$accountId', the SDK returned no " +
                    if (account == null) "config for its entry" else "instance")
                return false
            }
            attachListeners(instance)
            Log.i(TAG, "'$accountId' is available with its custom CleverTap ID")
            true
        } catch (t: Throwable) {
            // Same rule as at launch: a bad entry or a failed creation is logged, never thrown.
            Log.w(TAG, "Unable to create '$accountId'", t)
            false
        }
    }

    /**
     * Whether [accountId] can take a custom CleverTap ID. Like the SDK, which does not use a
     * custom ID given for an account that is not set up for one, the ID is then not saved either.
     */
    fun isCustomIdAccount(context: Context, accountId: String): Boolean {
        val application = context.applicationContext as? Application ?: return false
        if (customIdEntry(application, accountId) != null) {
            return true
        }
        Log.w(TAG, "'$accountId' is not an additionalInstances entry with useCustomCleverTapId, " +
            "the custom CleverTap ID is not used")
        return false
    }

    private fun customIdEntry(application: Application, accountId: String): JSONObject? =
        entries(application).map { it.value }.firstOrNull {
            it.optString("accountId") == accountId && it.optBoolean("useCustomCleverTapId", false)
        }

    /** Same listener wiring the launch accounts get. clevertap-react-native also wires on first use from JS. */
    private fun attachListeners(instance: CleverTapAPI) {
        try {
            Class.forName(LISTENER_PROXY_CLASS)
                .getMethod("attachToInstance", CleverTapAPI::class.java)
                .invoke(null, instance)
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to attach listeners to '${instance.accountId}' now, they are attached on first use from JS", t)
        }
    }

    private fun launchAccounts(application: Application): List<LaunchAccount> =
        entries(application).mapNotNull { (index, entry) ->
            try {
                createAccount(application, entry)
            } catch (t: Throwable) {
                Log.w(TAG, "Skipping additional instance at index $index", t)
                null
            }
        }

    /** The entries with their position in the list, which the skip logs name. */
    private fun entries(application: Application): List<IndexedValue<JSONObject>> {
        val json = readMetadata(application) ?: return emptyList()
        return try {
            val entries = JSONArray(json)
            (0 until entries.length()).mapNotNull { index ->
                val entry = entries.optJSONObject(index)
                if (entry == null) {
                    Log.w(TAG, "Skipping additional instance at index $index, it is not an object")
                }
                entry?.let { IndexedValue(index, it) }
            }
        } catch (t: Throwable) {
            Log.w(TAG, "Unable to parse $METADATA_KEY, no additional instances created", t)
            emptyList()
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
        // Until then the account is not created at launch; setLaunchCleverTapId creates it.
        val useCustomCleverTapId = entry.optBoolean("useCustomCleverTapId", false)
        val cleverTapId = if (useCustomCleverTapId) LaunchCleverTapIds.get(application, accountId) else null
        if (useCustomCleverTapId && cleverTapId == null) {
            Log.i(TAG, "No CleverTap ID saved for '$accountId' yet, not creating it at launch. " +
                "Call setLaunchCleverTapId to create it")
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
