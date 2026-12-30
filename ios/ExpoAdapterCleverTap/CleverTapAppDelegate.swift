import ExpoModulesCore
import CleverTapSDK
import CleverTapReact
import SystemConfiguration
import NotificationCenter

public class CleverTapAppDelegate: ExpoAppDelegateSubscriber, CleverTapURLDelegate, CleverTapSyncDelegate, UNUserNotificationCenterDelegate {
    /// iOS allows only one notification delegate. Forward existing delegates used by other libraries
    /// (e.g. expo-notifications, react-native-firebase) instead of replacing them.
    /// Stored as `weak` and remain `nil` if no delegate is set.
    private weak var previousNotificationCenterDelegate: UNUserNotificationCenterDelegate?

    /// The subscriber Expo created, kept so an account created after launch gets the URL delegate too.
    private static weak var current: CleverTapAppDelegate?

    /// Gives an account created by `setLaunchCleverTapId` the same URL delegate as the launch accounts.
    static func setUrlDelegateIfNeeded(_ accountId: String) {
        guard let delegate = current,
              let channels = Bundle.main.infoDictionary?["CTExpoURLDelegateChannels"] as? [Int32], !channels.isEmpty else {
            return
        }
        CleverTap.getGlobalInstance(accountId)?.setUrlDelegate(delegate)
    }

    /// True until the app first becomes active. A push tap that arrives before then launched the app.
    private var isLaunching = true

    /// Deep link of the last tapped push from an `additionalInstances` account. `handleOpenURL:`
    /// alone tracks it on the default account, so it is kept briefly to track it on the sender.
    private var pendingPushDeepLink: (url: String, accountId: String, tappedAt: Date)?

    private var isPushInForegroundEnabled: Bool {
        let notificationProps = Bundle.main.infoDictionary?["CTExpoNotificationProps"] as? [String: Any]
        return notificationProps?["EnablePushInForeground"] as? Bool ?? false
    }
    
    public func shouldHandleCleverTap(_ url: URL?, for channel: CleverTapChannel) -> Bool {
        let plistDict = Bundle.main.infoDictionary
        if let channels = plistDict?["CTExpoURLDelegateChannels"] as? [Int32] {
            let shouldHandle = channels.contains(channel.rawValue)
            return shouldHandle
        }
        return false
    }
    
    public func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey : Any]? = nil) -> Bool {
        CleverTapAppDelegate.current = self
        let plistDict = Bundle.main.infoDictionary
        let notificationProps = plistDict?["CTExpoNotificationProps"] as? [String: Any]
        var unCategories: Set<UNNotificationCategory> = []
        
        // Register categories with UNUserNotificationCenter
        if let notificationProps = notificationProps,
           let notificationCategories = notificationProps["NotificationCategories"] as? [[String: Any]] {
            
            notificationCategories.forEach { category in
                if let actions = category["actions"] as? [[String: Any]],
                   let identifier = category["identifier"] as? String {
                    
                    let unActions = actions.compactMap { action in
                        if let identifier = action["identifier"] as? String,
                           let titleValue = action["title"] as? String {
                            return UNNotificationAction(identifier: identifier, title: titleValue)
                        }
                        return nil
                    }
                    let unCategory = UNNotificationCategory(identifier: identifier, actions: unActions, intentIdentifiers: [], options: [])
                    unCategories.insert(unCategory)
                }
            }
        }

        let notificationCenter = UNUserNotificationCenter.current()

        // Remember the current delegate so we can forward to it. The check keeps us from
        // storing ourselves, to avoid an infinite forwarding loop.
        if let existingDelegate = notificationCenter.delegate, !(existingDelegate is CleverTapAppDelegate) {
            previousNotificationCenterDelegate = existingDelegate
        }

        // Must be called before `autoIntegrate()`. `autoIntegrate()` uses the current
        // delegate (or the next one that's set) for tap tracking, so we install ours first.
        notificationCenter.delegate = self
        notificationCenter.setNotificationCategories(unCategories)

        if let logLevel = Bundle.main.object(forInfoDictionaryKey: "CTExpoLogLevel") as? Int32 {
            CleverTap.setDebugLevel(logLevel)
        }
        
        CleverTap.autoIntegrate()
        
        if let channels = plistDict?["CTExpoURLDelegateChannels"] as? [Int32], !channels.isEmpty {
            CleverTap.sharedInstance()?.setUrlDelegate(self)
        }
                
        CTExpoAdditionalInstances.applicationDidLaunch(options: launchOptions)

        // The SDK keeps one URL delegate per account, so the accounts created above need it too.
        if let channels = plistDict?["CTExpoURLDelegateChannels"] as? [Int32], !channels.isEmpty {
            let entries = plistDict?["CTExpoAdditionalInstances"] as? [[String: Any]] ?? []
            for accountId in entries.compactMap({ $0["accountId"] as? String }) {
                CleverTap.getGlobalInstance(accountId)?.setUrlDelegate(self)
            }
        }

        NotificationCenter.default.addObserver(forName: UIApplication.didBecomeActiveNotification, object: nil, queue: .main) { [weak self] _ in
            self?.isLaunching = false
        }
        return true
    }

    /// With scenes (default from Expo SDK 58) the launch options no longer carry the tapped push,
    /// so `getInitialUrl` returns nothing. Set `launchDeepLink` from the launch tap instead.
    private func setLaunchDeepLinkIfNeeded(from response: UNNotificationResponse) {
        guard isLaunching,
              response.actionIdentifier == UNNotificationDefaultActionIdentifier,
              let manager = CleverTapReactManager.sharedInstance(),
              manager.launchDeepLink == nil,
              let deepLink = response.notification.request.content.userInfo["wzrk_dl"] as? String else {
            return
        }
        NSLog("clevertap-expo-plugin: setting launch deep link from the push that launched the app")
        manager.launchDeepLink = deepLink
    }

    /// With scenes (default from Expo SDK 58) UIKit skips `application:openURL:options:`, so
    /// `autoIntegrate` never sees deep links. Expo still forwards the URL here, so pass it on.
    /// Without a window scene in the manifest `autoIntegrate` handles it, so skip to avoid tracking twice.
    public func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        if usesWindowScenes {
            if let instance = pushAccountInstance(for: url) {
                instance.handleOpen(url, sourceApplication: nil)
            } else {
                CleverTap.handleOpen(url)
            }
        }
        return false
    }

    /// The account whose push tap just opened `url`, or nil for any other link.
    private func pushAccountInstance(for url: URL) -> CleverTap? {
        guard let pending = pendingPushDeepLink else { return nil }
        pendingPushDeepLink = nil
        // The SDK opens the link right after the tap. Later links with the same URL are not from it.
        // The SDK opens the link through NSURL, which can percent-encode it. Parse it the same
        // way before comparing. Swift's URL(string:) encodes some links differently.
        guard NSURL(string: pending.url)?.absoluteString == url.absoluteString, Date().timeIntervalSince(pending.tappedAt) < 10 else { return nil }
        return CleverTap.getGlobalInstance(pending.accountId)
    }

    private func rememberPushDeepLink(from response: UNNotificationResponse) {
        let userInfo = response.notification.request.content.userInfo
        guard response.actionIdentifier == UNNotificationDefaultActionIdentifier,
              let deepLink = userInfo["wzrk_dl"] as? String,
              let accountId = userInfo["wzrk_acct_id"] as? String,
              accountId != Bundle.main.object(forInfoDictionaryKey: "CleverTapAccountID") as? String else {
            pendingPushDeepLink = nil
            return
        }
        pendingPushDeepLink = (deepLink, accountId, Date())
    }

    /// True when Info.plist declares a window scene. A manifest with only other scene roles
    /// (for example CarPlay) still uses the app delegate life cycle.
    private var usesWindowScenes: Bool {
        let manifest = Bundle.main.object(forInfoDictionaryKey: "UIApplicationSceneManifest") as? [String: Any]
        let configurations = manifest?["UISceneConfigurations"] as? [String: Any]
        return configurations?["UIWindowSceneSessionRoleApplication"] != nil
    }

    /// autoIntegrate only attaches its tap tracking to a method that already exists, so deleting it stops
    /// `CleverTapPushNotificationClicked` from ever firing.
    /// That attached code runs before this body and reports the tap
    public func userNotificationCenter(_ center: UNUserNotificationCenter, didReceive response: UNNotificationResponse, withCompletionHandler completionHandler: @escaping () -> Void) {
        setLaunchDeepLinkIfNeeded(from: response)
        rememberPushDeepLink(from: response)

        let selector = #selector(UNUserNotificationCenterDelegate.userNotificationCenter(_:didReceive:withCompletionHandler:))

        guard let previousDelegate = previousNotificationCenterDelegate, previousDelegate.responds(to: selector) else {
            completionHandler()
            return
        }
        // Hand over the completion handler too, so they are the ones who reply.
        previousDelegate.userNotificationCenter?(center, didReceive: response, withCompletionHandler: completionHandler)
    }

    public func userNotificationCenter(_ center: UNUserNotificationCenter, willPresent notification: UNNotification, withCompletionHandler completionHandler: @escaping (UNNotificationPresentationOptions) -> Void) {
        if isPushInForegroundEnabled {
            NSLog("clevertap-expo-plugin: CleverTap will handle push in foreground")
            if #available(iOS 14.0, *) {
                completionHandler([.badge, .sound, .banner, .list])
            } else {
                completionHandler([.badge, .sound, .alert, .list])
            }
            return
        }
        // Disabled, but iOS still asks us because we own the delegate. Forward to the replaced
        // delegate so its foreground notification handling is preserved.
        let selector = #selector(UNUserNotificationCenterDelegate.userNotificationCenter(_:willPresent:withCompletionHandler:))
        guard let previousDelegate = previousNotificationCenterDelegate, previousDelegate.responds(to: selector) else {
            // No one to ask and foreground push was not requested.
            completionHandler([])
            return
        }
        previousDelegate.userNotificationCenter?(center, willPresent: notification, withCompletionHandler: completionHandler)
    }
}
