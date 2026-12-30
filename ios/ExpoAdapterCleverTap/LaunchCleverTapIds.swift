import Foundation

/// Custom CleverTap IDs handed over from JS with `setLaunchCleverTapId`, kept on the device so an
/// additional instance with `useCustomCleverTapId` can be created with its ID at the next launch.
enum LaunchCleverTapIds {

    private static let defaultsKey = "CTExpoLaunchCleverTapIds"

    static func get(_ accountId: String) -> String? {
        let ids = UserDefaults.standard.dictionary(forKey: defaultsKey) as? [String: String]
        guard let id = ids?[accountId], !id.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            return nil
        }
        return id
    }

    static func set(_ accountId: String, _ cleverTapId: String?) {
        var ids = UserDefaults.standard.dictionary(forKey: defaultsKey) as? [String: String] ?? [:]
        if let cleverTapId = cleverTapId, !cleverTapId.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty {
            ids[accountId] = cleverTapId
        } else {
            ids.removeValue(forKey: accountId)
            NSLog("clevertap-expo-plugin: Removed the saved CleverTap ID of '\(accountId)', it is not created at the next launch")
        }
        UserDefaults.standard.set(ids, forKey: defaultsKey)
        share(accountId, ids[accountId])
    }

    /// The Notification Service Extension cannot read the app's own defaults, so the ID is also
    /// kept in the app group. Without it the extension records push impressions under another ID.
    private static func share(_ accountId: String, _ cleverTapId: String?) {
        guard let appGroup = Bundle.main.object(forInfoDictionaryKey: "CTExpoPushAppGroup") as? String,
              !appGroup.isEmpty,
              let shared = UserDefaults(suiteName: appGroup) else {
            return
        }
        let key = "CTCleverTapId_\(accountId)"
        if let cleverTapId = cleverTapId {
            shared.set(cleverTapId, forKey: key)
        } else {
            shared.removeObject(forKey: key)
        }
    }
}
