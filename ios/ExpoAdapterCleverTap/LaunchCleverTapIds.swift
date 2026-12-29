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
        }
        UserDefaults.standard.set(ids, forKey: defaultsKey)
    }
}
