#if canImport(CTNotificationService)
import CleverTapSDK
import CTNotificationService

class NotificationService: UNNotificationServiceExtension {
  override func didReceive(_ request: UNNotificationRequest, withContentHandler contentHandler: @escaping (UNNotificationContent) -> Void) {
    super.didReceive(request, withContentHandler: contentHandler)
  }
}

func getUserDefaults(_ request: UNNotificationRequest) {
  // A push from one of the additionalInstances accounts is recorded on that account only.
  let userInfo = request.content.userInfo
  if let accountId = userInfo["wzrk_acct_id"] as? String,
     accountId != Bundle.main.object(forInfoDictionaryKey: "CleverTapAccountID") as? String {
    recordAdditionalInstanceImpression(accountId, userInfo)
    return
  }

  if let appGroup = Bundle.main.object(forInfoDictionaryKey: "CTExpoAppGroup") as? String {
        
        let defaults = UserDefaults(suiteName: appGroup)
        let profilename = defaults?.string(forKey: "CTProfileName")
        let profileEmail = defaults?.string(forKey: "CTProfileEmail")
        let profileIdentity = defaults?.string(forKey: "CTProfileIdentity")
        let profilePhone = defaults?.string(forKey: "CTProfilePhone")
        
        var profileDict = ["Name": profilename, "Email": profileEmail, "Identity": profileIdentity, "Phone": profilePhone].compactMapValues { $0 }
        
        if !profileDict.isEmpty {
            CleverTap.sharedInstance()?.onUserLogin(profileDict)
        }
    }
    CleverTap.sharedInstance()?.recordNotificationViewedEvent(withData: request.content.userInfo)
}

func recordAdditionalInstanceImpression(_ accountId: String, _ userInfo: [AnyHashable: Any]) {
  let entries = Bundle.main.object(forInfoDictionaryKey: "CTExpoAdditionalInstances") as? [[String: String]] ?? []
  guard let entry = entries.first(where: { $0["accountId"] == accountId }),
        let accountToken = entry["accountToken"] else {
    // accountId comes from the push payload, so pass it as an argument, never in the format.
    NSLog("clevertap-expo-plugin: Push from account %@ is not in additionalInstances, impression not recorded", accountId)
    return
  }
  // Region and proxy cannot be combined on iOS, same as for the app's own launch configs.
  let config: CleverTapInstanceConfig
  if let region = entry["accountRegion"] {
    config = CleverTapInstanceConfig(accountId: accountId, accountToken: accountToken, accountRegion: region)
  } else if let proxyDomain = entry["proxyDomain"], let spikyProxyDomain = entry["spikyProxyDomain"] {
    config = CleverTapInstanceConfig(accountId: accountId, accountToken: accountToken, proxyDomain: proxyDomain, spikyProxyDomain: spikyProxyDomain)
  } else if let proxyDomain = entry["proxyDomain"] {
    config = CleverTapInstanceConfig(accountId: accountId, accountToken: accountToken, proxyDomain: proxyDomain)
  } else {
    config = CleverTapInstanceConfig(accountId: accountId, accountToken: accountToken)
  }
  // Same identity keys as in the app, else a profile saved with only Phone is never a login here.
  // An empty list would make the SDK cache "no keys", so skip it.
  let identityKeys = (entry["identityKeys"] ?? "").components(separatedBy: ",").filter { !$0.isEmpty }
  if !identityKeys.isEmpty {
    config.identityKeys = identityKeys
  }
  if let handshakeDomain = entry["handshakeDomain"] {
    config.handshakeDomain = handshakeDomain
  }
  // Same as in the app, so the ID is not built from the vendor ID here either.
  if entry["disableIDFV"] == "true" {
    config.disableIDFV = true
  }
  let instance: CleverTap
  var customCleverTapId: String?
  if entry["useCustomCleverTapId"] == "true" {
    // The SDK keeps the first ID it stores for an account. Recording without the custom ID
    // would store another one here for good, so wait until the app has shared it.
    guard let cleverTapId = sharedCleverTapId(accountId) else {
      NSLog("clevertap-expo-plugin: No CleverTap ID shared for account %@, impression not recorded. Set iosPushAppGroup and call setLaunchCleverTapId in the app", accountId)
      return
    }
    config.useCustomCleverTapId = true
    instance = CleverTap.instance(with: config, andCleverTapID: cleverTapId)
    customCleverTapId = cleverTapId
  } else {
    instance = CleverTap.instance(with: config)
  }
  // Same as the default account, but with this account's own keys, e.g. CTProfileIdentity_<accountId>.
  // The default account's keys are never used here, so one account's user is never logged into another.
  let profileDict = savedProfile(keySuffix: "_\(accountId)")
  if !profileDict.isEmpty {
    if let customCleverTapId = customCleverTapId {
      // A login without the ID would move a custom ID account to an error CleverTap ID
      // when the saved user changes.
      instance.onUserLogin(profileDict, withCleverTapID: customCleverTapId)
    } else {
      instance.onUserLogin(profileDict)
    }
  }
  instance.recordNotificationViewedEvent(withData: userInfo)
}

/// The custom CleverTap ID the app shared for this account with `setLaunchCleverTapId`.
func sharedCleverTapId(_ accountId: String) -> String? {
  guard let appGroup = Bundle.main.object(forInfoDictionaryKey: "CTExpoAppGroup") as? String,
        !appGroup.isEmpty,
        let defaults = UserDefaults(suiteName: appGroup),
        let cleverTapId = defaults.string(forKey: "CTCleverTapId_\(accountId)"),
        !cleverTapId.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
    return nil
  }
  return cleverTapId
}

/// Profile fields the app saved in the app group, each key read with `keySuffix` appended.
func savedProfile(keySuffix: String) -> [String: String] {
  guard let appGroup = Bundle.main.object(forInfoDictionaryKey: "CTExpoAppGroup") as? String,
        !appGroup.isEmpty,
        let defaults = UserDefaults(suiteName: appGroup) else {
    return [:]
  }
  let keys = ["Name": "CTProfileName", "Email": "CTProfileEmail", "Identity": "CTProfileIdentity", "Phone": "CTProfilePhone"]
  return keys.compactMapValues { defaults.string(forKey: $0 + keySuffix) }
}
#endif
