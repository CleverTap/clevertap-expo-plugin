package expo.modules.adapters.clevertap

import android.content.Context
import android.util.Log

/**
 * Custom CleverTap IDs handed over from JS with `setLaunchCleverTapId`, kept on the device so
 * an additional instance with `useCustomCleverTapId` can be created with its ID at the next launch.
 */
object LaunchCleverTapIds {

    private const val PREFS_NAME = "expo_clevertap_launch_clevertap_ids"

    fun get(context: Context, accountId: String): String? =
        prefs(context).getString(accountId, null)?.takeIf { it.isNotBlank() }

    fun set(context: Context, accountId: String, cleverTapId: String?) {
        val editor = prefs(context).edit()
        if (cleverTapId.isNullOrBlank()) {
            editor.remove(accountId)
            Log.i("CleverTapExpo", "Removed the saved CleverTap ID of '$accountId', it is not created at the next launch")
        } else {
            editor.putString(accountId, cleverTapId)
        }
        editor.apply()
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
}
