package expo.modules.adapters.clevertap

import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class CleverTapExpoModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("CleverTapExpo")

        // On the main queue: the account is created here, and clevertap-react-native creates
        // every instance on the main thread to avoid two instances of one account.
        AsyncFunction("setLaunchCleverTapId") { accountId: String, cleverTapId: String? ->
            val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
            if (cleverTapId.isNullOrBlank()) {
                LaunchCleverTapIds.set(context, accountId, null)
                false
            } else if (!AdditionalInstances.isCustomIdAccount(context, accountId)) {
                false
            } else {
                LaunchCleverTapIds.set(context, accountId, cleverTapId)
                AdditionalInstances.createCustomIdAccount(context, accountId)
            }
        }.runOnQueue(Queues.MAIN)
    }
}
