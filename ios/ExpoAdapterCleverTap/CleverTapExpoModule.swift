import ExpoModulesCore

public class CleverTapExpoModule: Module {
    public func definition() -> ModuleDefinition {
        Name("CleverTapExpo")

        Function("setLaunchCleverTapId") { (accountId: String, cleverTapId: String?) in
            LaunchCleverTapIds.set(accountId, cleverTapId)
        }
    }
}
