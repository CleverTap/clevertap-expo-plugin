# Change Log
All notable changes to this project will be documented in this file.

### [Version 1.2.0](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/1.2.0) (December 31 2026)

#### Added
- Adds support for Expo SDK [58.0.0](https://expo.dev/changelog/sdk-58) and React Native [0.88](https://github.com/facebook/react-native/releases/tag/v0.88.2)
- Adds support for CleverTap React Native SDK [5.0.0](https://github.com/CleverTap/clevertap-react-native/blob/master/CHANGELOG.md#version-500-december-4-2026). On Android the plugin now installs CleverTap Android SDK 9.0.0, which React Native SDK 4.4.0 to 4.6.0 do not build with, so update `clevertap-react-native` to 5.0.0 together with the plugin. `additionalInstances` needs 4.4.0 or later, on older versions it is skipped with a warning at prebuild and at launch.
- Adds the `additionalInstances` config option for multi-instance support. Each listed account is created natively at app launch next to the default account, so it receives the push tap that cold-started the app and its launch-time content. In JS, use `CleverTap.getInstance(accountId)` for these accounts. Accounts known only at runtime can still be created from JS with `CleverTap.createInstance(config)`. See [Multiple CleverTap accounts](README.md#multiple-clevertap-accounts).
- Adds the `useCustomCleverTapId` option for `additionalInstances` entries and the `setLaunchCleverTapId(accountId, cleverTapId)` JS function. The app hands over the custom CleverTap ID at runtime. The plugin creates the account natively with that ID and the settings of its `additionalInstances` entry, at once on the first run and at launch from then on, so no `createInstance` call is needed for it. On iOS with `enablePushImpression`, the plugin shares the ID through the app group, so the Notification Service Extension records push impressions of that account under the same ID.

#### Android Platform ####
  - Adds support for CleverTap Android SDK [9.0.0](https://github.com/CleverTap/clevertap-android-sdk/blob/master/docs/CTCORECHANGELOG.md#version-900-december-3-2026)
  - Adds support for CleverTap Push Templates SDK [2.8.0](https://github.com/CleverTap/clevertap-android-sdk/blob/master/docs/CTPUSHTEMPLATESCHANGELOG.md#version-280-december-3-2026)
  - Adds support for CleverTap Huawei Push SDK [1.6.0](https://github.com/CleverTap/clevertap-android-sdk/blob/master/docs/CTHUAWEIPUSHCHANGELOG.md#version-160-december-3-2026)
  - Passes the `additionalInstances` accounts to `CleverTapRnAPI.initReactNativeIntegration` as launch configs.
  - Fixes Android build failures in apps that also use a library reading the `media3Version` Gradle property, such as `react-native-video`. The plugin now writes its media3 version as `clevertapMedia3Version` and removes the old property it wrote in earlier versions.
  - Fixes deep links not being tracked when they open an app that is already running. The plugin now passes links received in `onNewIntent` to the CleverTap SDK. The link is tracked on the account named by the push's `wzrk_acct_id`, or by a `wzrk_acct_id` query parameter in the link, the same way the CleverTap Android SDK chooses the account at cold start.
  - Fixes `customIdentifiers` values with spaces, such as `"Email, Phone"` or `"Email Phone"`, giving different identity keys on Android than on iOS. The plugin now writes a clean comma separated list to the manifest.

#### iOS Platform ####
  - Adds support for CleverTap iOS SDK [7.9.2](https://github.com/CleverTap/clevertap-ios-sdk/blob/master/CHANGELOG.md#version-792-december-1-2026), resolved transitively through `clevertap-react-native`.
  - Adds `source 'https://github.com/CleverTap/podspecs.git'` and `source 'https://cdn.cocoapods.org/'` to the generated Podfile. CleverTap iOS SDK 7.9.2 is published to CleverTap's specs repo and not to CocoaPods trunk, so `pod install` cannot find it without these lines.
  - Passes the `additionalInstances` accounts to `CleverTapReactManager applicationDidLaunchWithOptions:launchConfigs:`.
  - Applies `ios.enableURLDelegateChannels` to the `additionalInstances` accounts too, including an account created by `setLaunchCleverTapId`.
  - Passes `ios.disableIDFV` of an `additionalInstances` account to the Notification Service Extension, so the extension does not build that account's CleverTap ID from the vendor ID.
  - Fixes deep links not being tracked on Expo SDK 58, where apps use the UIKit scene life cycle. The plugin now passes URLs opened through `application:openURL:options:` to the CleverTap SDK itself.
  - Fixes `CleverTap.getInitialUrl` returning nothing on Expo SDK 58 when the app is launched by tapping a push notification with a deep link.
  - Tracks the deep link of a push from an `additionalInstances` account on that account. The CleverTap iOS SDK tracks a link with no `wzrk_acct_id` query parameter on the default account, so these links were counted there. Applies to apps using the UIKit scene life cycle, which is the default from Expo SDK 58.
  - Fixes `customIdentifiers` being split on spaces instead of commas, so a documented value like `"Email,Phone"` reached Info.plist as one invalid `CleverTapIdentifiers` entry and `onUserLogin` did not switch profiles. Comma and space separated values both work now. Devices that already called `onUserLogin` or set a profile with the old value are not fixed by this update. The CleverTap iOS SDK keeps the identity keys it saved then, in most cases none, so `onUserLogin` still does not switch profiles there. A reinstall picks up the new value.
  - Accepts `customIdentifiers` keys in any letter case, for the default account and for `additionalInstances` accounts, the same as on Android. The plugin writes them as `Identity`, `Email` and `Phone`, the only spelling the CleverTap iOS SDK accepts. Before, a value like `"email,phone"` was dropped by the SDK and `onUserLogin` did not identify users by those keys. Unsupported keys are left out and the plugin logs an error for them.

#### Fixed
- Fixes Android 12 and later sending a push tap to the default account when the app was already running in the background. The tap is now recorded on the account named by `wzrk_acct_id`, so pushes from `additionalInstances` accounts reach their own account and listeners.
- Fixes the Notification Service Extension recording push impressions from other accounts on the default account. With `enablePushImpression`, an impression is now recorded on the `additionalInstances` account named by `wzrk_acct_id`, and skipped for accounts the extension does not know. Before recording, the extension logs in the profile the app saved in the app group for that account, using the `CTProfileName`, `CTProfileEmail`, `CTProfileIdentity` and `CTProfilePhone` keys followed by `_<accountId>`.
- Fixes `pod install` failing with an unparseable `project.pbxproj` when `accountId`, `accountToken`, `accountRegion`, `proxyDomain`, `spikyProxyDomain` or `iosPushAppGroup` contains spaces or other special characters while push impressions are enabled. These values are now quoted in the Notification Service Extension build settings.
- Fixes `ios.disableIDFV` not reaching the Notification Service Extension for the default account. With `enablePushImpression` on, the extension built its CleverTap ID from the vendor ID even when the option was set. The plugin now writes `CleverTapDisableIDFV` to the extension's Info.plist too.
- Fixes the Notification Service Extension ignoring `customIdentifiers`. It always used `Identity` and `Email`, so a profile saved with only `CTProfilePhone` was never treated as a login there. With `enablePushImpression` on, the extension now uses the same identity keys as the app, for the default account and for `additionalInstances` accounts. If `customIdentifiers` leaves out `Identity` and `Email`, a saved `CTProfileIdentity` or `CTProfileEmail` alone no longer identifies the user in the extension, so save one of the configured keys. On a device where the extension already identified a user with `Identity` or `Email`, the CleverTap iOS SDK keeps those keys until the app is reinstalled.

### [Version 1.1.0](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/1.1.0) (September 7 2026)

#### Added
- Adds support for Expo SDK [57.0.0](https://expo.dev/changelog/sdk-57) and React Native [0.86](https://github.com/facebook/react-native/releases/tag/v0.86.3)
- Adds support for CleverTap React Native SDK [4.3.1](https://github.com/CleverTap/clevertap-react-native/blob/master/CHANGELOG.md#version-431-september-3-2026)

#### Android Platform ####
  - Adds support for CleverTap Android SDK [8.4.1](https://github.com/CleverTap/clevertap-android-sdk/blob/master/docs/CTCORECHANGELOG.md#version-841-august-7-2026)
  - Adds support for CleverTap Push Templates SDK [2.5.0](https://github.com/CleverTap/clevertap-android-sdk/blob/master/docs/CTPUSHTEMPLATESCHANGELOG.md#version-250-july-28-2026)
  - Adds `android.inAppFragmentlessBanners` config option, which writes the `CLEVERTAP_INAPP_FRAGMENTLESS_BANNERS` manifest flag so custom-HTML header and footer in-apps render when the host Activity is not a `FragmentActivity`. Off by default.

#### iOS Platform ####
  - Adds support for CleverTap iOS SDK [7.8.1](https://github.com/CleverTap/clevertap-ios-sdk/blob/master/CHANGELOG.md#version-781-august-7-2026), resolved transitively through `clevertap-react-native`.

### [Version 1.0.0](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/1.0.0) (March 26, 2026)

#### Added
- Adds support for Expo SDK [55.0.0](https://expo.dev/changelog/sdk-55) and React Native [0.83](https://reactnative.dev/blog/2025/01/21/react-native-0.83)
- Adds support for CleverTap React Native SDK [4.0.0](https://github.com/CleverTap/clevertap-react-native/blob/master/CHANGELOG.md#version-400-march-17-2026)

#### Android Platform ####
  - Adds `android.notificationIcon` config option for custom push notification icons (required for Expo 55+ where `notification.icon` was removed from app.json)

### [Version 0.0.4](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/0.0.4) (Jan 6, 2025)

> **Note**: This is a beta release. While fully functional, it may contain issues that will be addressed in future releases.

#### Fixed
- Fixes APNS push token not found issue.

### [Version 0.0.3](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/0.0.3) (Oct 30, 2025)

> **Note**: This is a beta release. While fully functional, it may contain issues that will be addressed in future releases.

#### Added
- Adds support for Expo SDK [53.0.0](https://expo.dev/changelog/sdk-53) and React Native [0.79](https://reactnative.dev/blog/2025/04/08/react-native-0.79)
- Adds support for CleverTap React Native SDK [3.7.0](https://github.com/CleverTap/clevertap-react-native/blob/master/CHANGELOG.md#version-370-october-3-2025)
- Adds `encryptionInTransit` parameter to enable encryption for all event data sent over the network.
- Adds `enablePlayReview` feature for Android to support Google Play In-App Review as a System In-App Function

### [Version 0.0.2](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/0.0.2) (May 26, 2025)

> **Note**: This is a beta release. While fully functional, it may contain issues that will be addressed in future releases.

#### Improvement
- Reduces npm package size
- 
#### Fixed
- Fixes an issue where push notifications do not persist in the notification tray when the app is in the foreground.

### [Version 0.0.1](https://github.com/CleverTap/clevertap-expo-plugin/releases/tag/0.0.1) (March 11, 2025)

> **Note**: This is a beta release. While fully functional, it may contain issues that will be addressed in future releases.

#### Added
- Initial beta release of Expo plugin to integrate clevertap-react-native sdk in managed workflow
- Support for CleverTap core functionality in Expo managed apps
- Automated native code configuration for both Android and iOS platforms
