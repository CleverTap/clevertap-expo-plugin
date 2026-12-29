package expo.modules.adapters.clevertap

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CleverTapExpoModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("CleverTapExpo")

        Function("setLaunchCleverTapId") { accountId: String, cleverTapId: String? ->
            val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
            LaunchCleverTapIds.set(context, accountId, cleverTapId)
        }
    }
}
