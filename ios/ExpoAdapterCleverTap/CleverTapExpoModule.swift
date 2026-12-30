import ExpoModulesCore

public class CleverTapExpoModule: Module {
    public func definition() -> ModuleDefinition {
        Name("CleverTapExpo")

        // On the main queue: the account is created here, and clevertap-react-native creates
        // every instance on the main thread, where the SDK's instance list is safe to change.
        AsyncFunction("setLaunchCleverTapId") { (accountId: String, cleverTapId: String?) -> Bool in
            guard let cleverTapId = cleverTapId,
                  !cleverTapId.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
                LaunchCleverTapIds.set(accountId, nil)
                return false
            }
            guard CTExpoAdditionalInstances.isCustomIdAccount(accountId) else {
                return false
            }
            LaunchCleverTapIds.set(accountId, cleverTapId)
            guard CTExpoAdditionalInstances.createCustomIdAccount(accountId, cleverTapID: cleverTapId) else {
                return false
            }
            CleverTapAppDelegate.setUrlDelegateIfNeeded(accountId)
            return true
        }.runOnQueue(.main)
    }
}
