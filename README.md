<p align="center">
 <img src="https://github.com/CleverTap/clevertap-ios-sdk/blob/master/docs/images/clevertap-logo.png" width = "50%"/>
</p>

# CleverTap Expo Plugin
[![npm version](https://badge.fury.io/js/clevertap-expo-plugin.svg)](https://badge.fury.io/js/clevertap-expo-plugin)
<a href="https://github.com/CleverTap/clevertap-expo-plugin/releases">
    <img src="https://img.shields.io/github/release/CleverTap/clevertap-expo-plugin.svg" />
</a>
[![npm downloads](https://img.shields.io/npm/dm/clevertap-expo-plugin.svg)](https://www.npmjs.com/package/clevertap-expo-plugin)

## 👋 Introduction
Learn how to integrate the CleverTap SDK into your Expo React Native application. This guide explains how to set up and configure CleverTap's features using the Expo plugin.

For more information check out our [website](https://clevertap.com/ "CleverTap")  and  [documentation](https://developer.clevertap.com/docs/ "CleverTap Technical Documentation").

To get started, sign up [here](https://clevertap.com/live-product-demo/).

## 📋 Overview
Expo is a framework and platform built around React Native that helps you develop, build, and deploy React Native applications quickly. The CleverTap Expo plugin provides a streamlined way to integrate the CleverTap React Native SDK into your Expo application without writing native code.
It enables customization during the prebuild phase of managed workflow builds, eliminating the need to eject to a bare workflow. Specifically tailored for CleverTap integration, this plugin simplifies the setup by automatically generating and configuring the required native code files to ensure the CleverTap React Native SDK functions seamlessly. Consider this plugin as an automated way to implement the required native configurations, saving you from manually writing platform-specific code for CleverTap integration.

## 🧩 Compatibility Matrix
To ensure smooth integration of the CleverTap Expo plugin, please reference the following compatibility matrix. This table outlines the supported versions of CleverTap Expo Plugin, Expo SDK, React Native, and the CleverTap React Native SDK that work together effectively.

| CleverTap Expo Plugin version | Expo SDK version | React Native version | CleverTap React Native SDK version |
|-------------------------------|------------------|----------------------|------------------------------------|
| 0.0.1                         | 52.0.0           | 0.77                 | 3.2.0                              |
| 0.0.2                         | 52.0.0           | 0.77                 | 3.2.0                              |
| 0.0.3                         | 53.0.0           | 0.79                 | 3.7.0                              |
| 0.0.4                         | 53.0.0           | 0.79                 | 3.7.0                              |
| 1.0.0                         | 55.0.0           | 0.83                 | 4.0.0                              |
| 1.1.0                         | 57.0.0           | 0.86                 | 4.3.1                              |
| 1.2.0                         | 58.0.0           | 0.88                 | 5.0.0                              |

## 🚀 Install and Integration

### Step 1: Install the CleverTap React Native SDK
```sh
npm install clevertap-react-native
```

### Step 2: Install the CleverTap Expo Plugin
```sh
npx expo install @clevertap/clevertap-expo-plugin
```

### Step 3: Add the plugin to your app.json

In your `app.json` file, add the CleverTap Expo Plugin configuration. Below is an example configuration showing both mandatory and optional parameters with their default values where applicable:

**app.json**
```json
{
  "expo" : {
    "plugins": [
      [
        "@clevertap/clevertap-expo-plugin",
        {
          "accountId": "WWW-AAA-BBBB",
          "accountToken": "AAA-BBB-CCCC",
          "accountRegion": "eu1",
          "disableAppLaunchedEvent": false,
          "logLevel": 0, 
          "encryptionLevel": 1, 
          "encryptionInTransit": true,
          "proxyDomain": "analytics.example.com", 
          "spikyProxyDomain": "spiky.example.com",
          "customIdentifiers": "Email,Phone", 
          "android": {
            "features": {
              "enablePush": true, 
              "enablePushTemplates": true, 
              "enableInApp": true, 
              "enableInbox": true, 
              "enableMediaForInAppsInbox": true, 
              "enableInstallReferrer": true, 
              "enableHmsPush": false, 
              "enableGoogleAdId": false,
              "enablePlayReview": true
            },
           "notificationIcon": "./assets/notification-icon.png",
           "customNotificationSound": ["notification_sound.mp3", "alert_tone.mp3","reminder. mp3"],
           "backgroundSync": "1", 
           "defaultNotificationChannelId": "default_channel", 
           "inAppExcludeActivities": "SplashActivity", 
           "sslPinning": "1", 
           "inAppFragmentlessBanners": false,
           "registerActivityLifecycleCallbacks": true 
          },
           "ios": {
            "mode": "development", //Mandatory
            "disableIDFV": true, //Optional, default: false
            "enableFileProtection": true, //Optional, default: false
            "enableURLDelegateChannels": [ 0, 1, 2 ], //Optional, default: null
            "notifications": {
              "enableRichMedia": true, 
              "enablePushImpression": true, 
              "enablePushTemplate": true, 
              "enablePushInForeground": true, 
              "iosPushAppGroup": "group.com.clevertap.expoDemo", 
              "notificationCategories": [
                {
                  "identifier": "CTNotification",
                  "actions": [ { "identifier": "action1",  "title": "title1" } ]
                }
              ] 
            }
          }
        }
      ]
    ]
  }
  }
```

### Step 4: Configure your app.json
The CleverTap Expo plugin supports a wide range of configuration options to customize your integration:

#### Core Configuration Options

| Property | Type | Description | Default Behavior |
|----------|------|-------------|-----------------|
| accountId | string | Required. Your CleverTap Account ID, available in the CleverTap dashboard under Settings. | No default, must be provided. |
| accountToken | string | Required. Your CleverTap Account Token, available in the CleverTap dashboard under Settings. | No default, must be provided. |
| accountRegion | string | Optional. Your CleverTap account region, e.g., "in1", "us1", "sg1", etc. | If not specified, region is determined automatically based on your account. |
| disableAppLaunchedEvent | boolean | Optional. Set to true to disable automatic App Launched event tracking. | Default is false (App Launched event is tracked). |
| logLevel | number | Optional. The logging level. | Default is -1 (all logging disabled). Set to 0 for minimal SDK integration logging, 2 for debug output, or 3 for verbose output. |
| encryptionLevel | number | Optional. `0` no encryption, `1` encrypts PII data (Name, Email, Identity, Phone), `2` encrypts all data including non-PII. | Default is 0 (no encryption). |
| encryptionInTransit | boolean | Optional. Set to true to enable encryption over the network for PII data. | Default is false. |
| proxyDomain | string | Optional. Your custom proxy domain, e.g., "analytics.yourdomain.com". | Default is null (uses standard CleverTap endpoints). |
| spikyProxyDomain | string | Optional. Your custom spiky proxy domain for push impression events. | Default is null (uses standard CleverTap endpoints). |
| customIdentifiers | string or string[] | Custom identifiers to enable custom identity management, as a comma-separated string (`"Email,Phone"`) or an array (`["Email", "Phone"]`). Specify which identifiers CleverTap should use for user identification during `onUserLogin()` calls. Supported keys are `Identity`, `Email` and `Phone`, in any letter case. Other keys are left out, and prebuild logs an error for them on iOS. | Default is Identity,Email. |
| additionalInstances | array | Optional. Extra CleverTap accounts created at app launch next to the default account. Use CleverTap React Native SDK 5.0.0 with this plugin version, older versions do not build on Android with it. The feature first shipped in React Native SDK 4.4.0, and on versions older than that it is skipped with a warning. See [Multiple CleverTap accounts](#multiple-clevertap-accounts). | Default is none (only the default account is created at launch). |

#### Android-Specific Configuration

| Property | Type | Description | Default Behavior |
|----------|------|-------------|-----------------|
| android.features.enablePush | boolean | Enable Firebase Cloud Messaging integration for push notifications. When enabled, CleverTap automatically handles FCM notifications. When disabled, developers must manually handle CleverTap push notifications through custom implementation or third-party push plugins. | Default is false (automatic FCM handling disabled). |
| android.features.enablePushTemplates | boolean | Enable advanced push templates. When enabled, CleverTap will support rich, interactive push notification templates with custom UI components, such as auto-carousel push notifications, rating notifications, product display notifications, and other interactive templates. | Default is false (push templates disabled). |
| android.features.enableInApp | boolean | Enable in-app messages. When enabled, CleverTap will display in-app notifications according to your campaigns configured in the dashboard. | Default is false (in-app messages disabled). |
| android.features.enableInbox | boolean | Enable App Inbox feature. When enabled, CleverTap creates a dedicated section within your app where users can receive and access persistent content sent directly from the CleverTap dashboard. This content remains accessible to users until explicitly deleted, unlike standard push notifications that disappear once viewed. | Default is false (app inbox disabled). |
| android.features.enableMediaForInAppsInbox | boolean | Enable media support for in-app messages and app inbox. When enabled, your in-app notifications and inbox messages can display video content. | Default is false (media support disabled). |
| android.features.enableInstallReferrer | boolean | Enable install attribution tracking. When enabled, CleverTap will track installation attribution data to help measure campaign effectiveness. | Default is false (install attribution disabled). |
| android.features.enableHmsPush | boolean | Enable Huawei Push Service (HMS) integration. When enabled, CleverTap will send push notifications through both HMS and FCM, ensuring delivery to Huawei devices that don't support Google services. | Default is false (HMS push disabled). |
| android.features.enableGoogleAdId | boolean | Enable Google Advertising ID collection. When enabled, CleverTap will use the Google Advertising ID to uniquely identify users instead of generating its own device identifiers. | Default is false (Google Ad ID collection disabled). |
| android.features.enablePlayReview | boolean | Enable Google Play In-App Review feature. When enabled, CleverTap supports the Google Play In-App Review API as a System In-App Function, allowing users to rate and review your app without leaving the app. This can be triggered as a button action within an in-app message or as a standalone campaign action from the CleverTap dashboard. | Default is false (Play In-App Review disabled). |
| android.notificationIcon | string | Path to notification icon PNG for CleverTap push notifications (e.g. `"./assets/notification-icon.png"`). Required for Expo 55+ where `notification.icon` was removed from app.json. If `expo-notifications` plugin is also configured with an icon, the CleverTap plugin detects it and skips duplicate copy. | Default is null (no custom notification icon). |
| android.customNotificationSound | string or string[] | Specify custom notification sound file(s) placed in the assets folder. These sound files can then be used when creating notification channels in your app with `CleverTapAPI.createNotificationChannel()`. | Default is null (uses default system sound). |
| android.backgroundSync | string | Enable CleverTap's Pull Notification via background ping service. When set to "1", this feature enables reaching users on devices that suppress or restrict regular push notifications through GCM/FCM, providing an alternative delivery mechanism. | Default is "0" (background sync disabled). |
| android.defaultNotificationChannelId | string | Specify a default notification channel ID for push notifications. This channel will be used as a fallback when a push notification specifies a channel that doesn't exist in the app, ensuring notifications are always displayed. | Default is null (falls back to a CleverTap created "Miscellaneous" channel if no valid channel is found). |
| android.inAppExcludeActivities | string | Comma-separated list of activities where in-app messages should not be shown. | Default is null (shows in-apps in all activities). |
| android.sslPinning | string | Set to "1" to enable SSL pinning for added security. | Default is "0" (SSL pinning disabled). |
| android.inAppFragmentlessBanners | boolean | Set to true to let custom-HTML header and footer in-app notifications render when the host Activity is not a `FragmentActivity` (for example Unity or Unreal game engines). Requires CleverTap Android SDK v8.4.1 or above. | Default is false (header/footer in-apps require a `FragmentActivity`). |
| android.registerActivityLifecycleCallbacks | boolean |  Register activity lifecycle callbacks automatically. When enabled, CleverTap will automatically register for Android activity lifecycle events. This is strongly recommended as many CleverTap features depend on these callbacks to function properly, including session tracking, in-app notifications, and user engagement metrics. | Default is true (lifecycle callbacks enabled). |

#### iOS-Specific Configuration

| Property | Type | Description | Default Behavior |
|----------|------|-------------|-----------------|
| iOS.mode | string | Set the APNs environment in entitlement to "development" or "production" for push notifications. This determines whether the app uses the sandbox or production APNs servers. | Default value is automatically set based on the provisioning profile. |
| iOS.disableIDFV | Boolean | Set to `true` to disable the collection of the Identifier for Vendor (IDFV). The CleverTap SDK then does not send the IDFV and does not use it to build the CleverTap ID. With `enablePushImpression`, the Notification Service Extension follows the same setting. | Default is false, so the IDFV is collected and used. |
| iOS.enableFileProtection | boolean | Enable file protection by setting the "NSDataWritingFileProtectionComplete" option when writing data to disk, ensuring maximum security by restricting access until the device is unlocked. | Default is NSFileProtectionCompleteUntilFirstUserAuthentication, meaning the file is inaccessible only until the user unlocks the device for the first time after boot. |
| iOS.notifications.notificationCategories | [NotificationCategory] | Enable when the client wants to define and handle custom notification categories, enabling interactive notification actions such as buttons or custom UI elements. | Default is null. |
| iOS.notifications.enablePushInForeground | Boolean | This value should be set when client wants to receive push notifications in the foreground. | Default is false. |
| iOS.notifications.enableRichMedia | Boolean | Enable if user wants to integrate CTNotificationService Extension. Client will be able to use Rich Push from dashboard. | Default is false (fallback to only receive standard push notifications without rich media content). |
| iOS.notifications.enablePushTemplate | Boolean | This value should be set to true if user wants to add Notification Content Extension target. | Default is false (fallback to only receive standard push notifications without rich media content). |
| iOS.notifications.enablePushImpression | Boolean | Enable if user wants to integrate CTNotificationService Extension. This value should be set to true if user wants to enable logging Push Impressions event on Dashboard. | Default is false. |
| iOS.notifications.iosPushAppGroup | string | This value should be set to to enable logging Push Impressions to dashboard. The user profile details should be saved in specified "app group". When push notification is received, the saved profile details will be used to log Push Impression to correct profile. | Default is null. (Should be set to log Push Impressions) |


#### Multiple CleverTap accounts

From CleverTap React Native SDK 4.4.0 one app can talk to several CleverTap accounts. The account set with `accountId` / `accountToken` above is the default account and keeps working through the top-level `CleverTap` object. There are two ways to add more:

| Way | When to use it | How you get the account in JS |
|-----|----------------|-------------------------------|
| `additionalInstances` in app.json | The account sends push notifications to this app, or shows in-apps, Native Display units or variables on the first screen. | `CleverTap.getInstance(accountId)` |
| `CleverTap.createInstance(config)` in JS | The credentials are only known at runtime. Needs no plugin config. | `await CleverTap.createInstance(config)` |

Accounts listed in `additionalInstances` are created natively at app launch, before any screen is shown, the same way as the default account. An account created from JS only exists once your JS bundle runs, so it misses the push tap that cold-started the app. On Android it also misses the push itself: a push that arrives while the app is not running is not shown at all, because the SDK finds no account for it.

```json
"additionalInstances": [
  {
    "accountId": "YOUR SECOND ACCT ID",
    "accountToken": "YOUR SECOND ACCT TOKEN",
    "accountRegion": "eu1",
    "logLevel": 3,
    "customIdentifiers": "Email,Phone",
    "android": { "useGoogleAdId": false },
    "ios": { "disableIDFV": false }
  }
]
```

```javascript
const CleverTap = require('clevertap-react-native');

const insurance = CleverTap.getInstance('YOUR SECOND ACCT ID');
insurance.recordEvent('Policy Viewed');
insurance.addListener(CleverTap.CleverTapPushNotificationClicked, (event) => {
  // Fires even when this push tap cold-started the app
});
```

Each entry needs `accountId` and `accountToken`, and accepts the same optional keys as the account config, applied to that account only: `accountRegion`, `proxyDomain`, `spikyProxyDomain`, `handshakeDomain`, `logLevel`, `disableAppLaunchedEvent`, `encryptionLevel`, `encryptionInTransit`, `customIdentifiers`, `analyticsOnly`, `enablePersonalization`, `useCustomCleverTapId` (see [below](#custom-clevertap-id-for-an-extra-account)), `android.useGoogleAdId`, `android.backgroundSync`, `ios.disableIDFV` and `ios.enableFileProtection`.

`expo prebuild` fails with a clear message when an entry is invalid, for example a missing `accountToken`, a duplicate `accountId`, an `encryptionLevel` outside `0`-`2` or a key that is not in the list above (such as `region` instead of `accountRegion`).

Things to know:
- Do not call `createInstance` for an account listed in `additionalInstances`. The app.json config is the single source of truth, and a second config in the same run is silently ignored. This holds for an entry with `useCustomCleverTapId` too: `setLaunchCleverTapId` creates it from its app.json entry, see below.
- On CleverTap React Native SDK versions older than 4.4.0 `additionalInstances` is skipped. `expo prebuild` and the native launch code both log a warning. Plugin 1.2.0 installs CleverTap Android SDK 9.0.0, which needs CleverTap React Native SDK 5.0.0 to build on Android, so use 5.0.0 with it.
- app.json is usually committed. To keep tokens out of source control, use `app.config.js` and read them from environment variables.
- Every listed account adds a little work to app start.
- Push tokens: accounts listed in `additionalInstances` exist when the device token arrives, so the SDK passes the APNs token (iOS) and refreshed FCM tokens (Android) to them automatically. An account created later from JS with `createInstance` may miss it; pass the token to its handle with `setFCMPushToken(token)`. On iOS the same function takes the APNs token.
- A key you leave out of an entry does not default the same way on both platforms. On iOS the extra account uses the SDK default. On Android it copies the default account's `disableAppLaunchedEvent`, `encryptionInTransit`, `android.features.enableGoogleAdId`, `android.backgroundSync` and `android.sslPinning`. To stop that, set `disableAppLaunchedEvent`, `encryptionInTransit`, `android.useGoogleAdId` and `android.backgroundSync` (both booleans) in the entry. SSL pinning cannot be set per entry, it always follows the default account.
- `encryptionInTransit` on an extra account works on Android only for now. CleverTap iOS SDK 7.9.2 drops the setting for non-default accounts, so on iOS that account's data goes over HTTPS without the extra encryption. The default account is not affected.
- `ios.enableURLDelegateChannels` applies to the default account and to all `additionalInstances` accounts, including a `useCustomCleverTapId` entry created by `setLaunchCleverTapId`. An account created from JS with `createInstance` does not get it, so the SDK opens that account's links from every channel, including the channels you left out of the list.
- Push impressions (iOS, `enablePushImpression`): the Notification Service Extension records each impression on the account that sent the push, using the `wzrk_acct_id` in the payload. Pushes from accounts not listed in `additionalInstances` are not recorded. To tie an impression to the right user, save that account's profile in the app group with keys ending in `_<accountId>`, see [Push impressions for extra accounts](#push-impressions-for-extra-accounts). If you use your own NSE through `iosNSEFilePath`, add the same routing to it.
- Config changes take effect after `expo prebuild` and a new native build.

##### Custom CleverTap ID for an extra account

A custom CleverTap ID belongs to one user or device, so it cannot live in app.json. Mark the entry with `"useCustomCleverTapId": true`:

```json
"additionalInstances": [
  {
    "accountId": "YOUR SECOND ACCT ID",
    "accountToken": "YOUR SECOND ACCT TOKEN",
    "accountRegion": "eu1",
    "customIdentifiers": "Email,Identity",
    "useCustomCleverTapId": true
  }
]
```

Then hand the ID over at runtime:

```javascript
import { setLaunchCleverTapId } from '@clevertap/clevertap-expo-plugin';
const CleverTap = require('clevertap-react-native');

// For example after login, once you know the ID. This saves the ID and creates the account
// from its app.json entry, so there is no second config to write in JS.
const created = await setLaunchCleverTapId('YOUR SECOND ACCT ID', 'CUST-88231');
if (created) {
  const account = CleverTap.getInstance('YOUR SECOND ACCT ID');
  account.recordEvent('Logged In');
}
```

- `setLaunchCleverTapId` saves the ID on the device and, if the account does not exist yet in this run, creates it natively with that ID and with the settings of its app.json entry. From the next app launch, the account is created at launch like any other entry.
- It returns a promise that resolves `true` when the account exists. It resolves `false` when the `accountId` is not an `additionalInstances` entry with `useCustomCleverTapId` (the ID is then not saved either, the same way the CleverTap SDK does not use a custom ID for an account that is not set up for one), when the account could not be created (see the native log), or after a call with `null`.
- Until an ID is saved, the account is not created at launch, so it misses the push tap that cold-started the app on that first run. On Android a push for it that arrives while the app is not running is not shown at all.
- The CleverTap ID is fixed when the account is first created on the device. A later call with another ID saves that ID, but the SDK keeps the first one. So use one stable ID per device for the account.
- The identity keys are fixed by the account's first run too. They come from `customIdentifiers` in the entry, or `Identity` and `Email` when it is left out. Changing `customIdentifiers` later does not change them on a device that already ran the account.
- `setLaunchCleverTapId(accountId, null)` removes the saved ID, so the account is no longer created at launch. An account that already exists in this run stays until the app restarts.

For handles, per-account listeners and everything else on the JS side, see the [CleverTap React Native multi-instance guide](https://github.com/CleverTap/clevertap-react-native/blob/master/docs/multiinstance.md).

### Step 5: Additional Android Configurations
Configure additional Android-specific settings in your app.json file.

#### Step 5.1: Android Permissions
To ensure that CleverTap functions properly, add the required permissions to your app.json:
```json
{
  "expo": {
    "android": {
      "permissions": [
        "android.permission.ACCESS_NETWORK_STATE",
        "android.permission.INTERNET",
        "android.permission.POST_NOTIFICATIONS"
      ]
    }
  }
}
```
- **ACCESS_NETWORK_STATE**: Allows CleverTap to check network connectivity before attempting data transfers
- **INTERNET**: Required for CleverTap to send and receive data from servers
- **POST_NOTIFICATIONS**: Required for Android 13+ devices to display push notifications


### Step 6: Additional Android Configuration for Push Notifications (Optional)
After setting up the basic configuration in your app.json, you may need additional platform-specific setup to ensure proper functioning of push notifications on Android devices. The following sub-steps will guide you through configuring Firebase Cloud Messaging (FCM), Huawei Mobile Services (HMS) Push, and custom notification icons.

#### Step 6.1: Firebase Cloud Messaging (FCM) Configuration
For Firebase Cloud Messaging on Android, place your google-services.json file in the assets folder and add the following to your app.json:
```json
{
  "expo": {
    "android": {
      "googleServicesFile": "./assets/google-services.json"
    }
  }
}
```

#### Step 6.2: Huawei Messaging Services (HMS) Push Configuration
If you've enabled HMS Push support by setting `android.features.enableHmsPush` to `true`, place your agconnect-services.json file in the assets folder of your project. No specific property needed for agconnect-services.json, just ensure it's placed in the assets folder.

#### Step 6.3: Custom Notification Icon
Configure your notification icon in the CleverTap plugin config under the `android` section:
```json
"android": {
  "notificationIcon": "./assets/notification-icon.png"
}
```
The plugin copies the icon to Android drawable resources and configures CleverTap to use it. Ensure that your icon follows Android's guidelines for notification icons (white on transparent, 96x96 pixels recommended).

> **Expo 55+ Migration:** The `notification.icon` field was removed from `app.json` in Expo SDK 55. Use `android.notificationIcon` in the plugin config instead. For Expo 53/54, the legacy `notification.icon` field still works as a fallback.

> **Using with `expo-notifications`:** If you also use the `expo-notifications` plugin with an icon config, the CleverTap plugin detects the existing drawable and skips the copy. However, you still need to set `android.notificationIcon` for CleverTap to reference the icon in push notifications.

### Step 7: Additional iOS Configuration for Notification Extensions

#### Step 7.1: Additional iOS Configuration for Provisioning Profiles Setup When Extensions Are Enabled

After configuring the basic settings in your app.json, if you want to use Notification Service Extension or Notification Content Extension, you must add the extra property inside app.json as shown below. Ensure that you have created the appropriate App IDs and provisioning profiles for each extension.

```
{
  "expo": {
   ….
    "extra": {
      "eas": {
        "projectId": “xxxx”,
        "build": {
          "experimental": {
            "ios": {
              "appExtensions": [
                {
                  "targetName": "NotificationService",
                  "bundleIdentifier": “xxxx”,
                  "entitlements": {
                    "com.apple.security.application-groups": [
                      "group.xxxx”
                    ]
                  }
                },
                {
                  "targetName": "NotificationContent",
                  "bundleIdentifier": “xxxx”,
                  "entitlements": {
                    "com.apple.security.application-groups": [
                      "group.xxxx”
                    ]
                  }
                }
              ]
            }
          }
        }
      }
    }
…
}

```

#### Step 7.2: Additional iOS Configuration for Push Impressions (Optional)

After configuring the basic settings in your app.json, the next step is to create an App Group Identifier to enable data sharing between your main app and the Notification Service Extension. This app group will be assigned to both the main target and the Notification Service Extension target during the prebuild phase. 
For detailed steps on App Group configuration, refer to this (documentation)[https://developer.apple.com/documentation/xcode/configuring-app-groups].

```
"ios": {
...
  "notifications": {
    "enablePushImpression": true,
    "iosPushAppGroup": "group.com.clevertap.expoDemo"
  }
...
}
```

Within your app, you'll need to save profile data—such as Name, Identity, Email, and Phone in UserDefaults. Our example app includes sample code demonstrating this process. The stored profile data will then be retrieved by the Notification Service Extension (NSE) to send it to CleverTap's servers. You can find more details here: React Native Push Notification – (iOS Push Impression)[https://developer.clevertap.com/docs/react-native-push-notification#push-impression-in-ios].

```
userDefaults.set("CTProfileName", 'testUserA1', "group.com.clevertap.expoDemo", (err, data) => {
  if (!err) console.log('Saved CTProfileName: testUserA1')
})
//remaining data
...
```

With `ios.disableIDFV`, the Notification Service Extension does not use the vendor ID either. It cannot get the CleverTap ID the app generated, so the saved profile data is what ties the impression to the user.

##### Push impressions for extra accounts

A push from one of the `additionalInstances` accounts is recorded on that account. Before recording it, the Notification Service Extension logs in the profile saved for that account, using the same four keys followed by `_<accountId>`:

```
userDefaults.set("CTProfileEmail_YOUR SECOND ACCT ID", 'insurance-user@example.com', "group.com.clevertap.expoDemo", (err, data) => {
  if (!err) console.log('Saved CTProfileEmail for the second account')
})
//CTProfileName_<accountId>, CTProfileIdentity_<accountId>, CTProfilePhone_<accountId>
...
```

- The default account's keys (`CTProfileName` and so on) are never used for an extra account, so one account's user is never logged into another.
- If no keys are saved for the account, the impression is still recorded, but it may not be tied to the user who received the push.
- For an account with `useCustomCleverTapId`, the extension creates the account with the ID you gave to `setLaunchCleverTapId`, the same way the app does. The plugin shares the ID through the app group, so `iosPushAppGroup` must be set. Impressions of the account are not recorded until the app has called `setLaunchCleverTapId` for it, and they stop again after `setLaunchCleverTapId(accountId, null)`.
- For an account with `ios.disableIDFV`, the extension does not use the vendor ID either, but it cannot get the CleverTap ID the app generated. Save at least one of the account's identity keys (`Identity` or `Email` by default, or the ones in `customIdentifiers`). They are the only thing in that impression that points to the user.

### Step 8: Prebuild your application

Run the following command to generate native files required for the CleverTap Expo plugin:
```sh
npx expo prebuild
```
Use `npx expo prebuild --clean` to regenerate native code from scratch by deleting existing native directories. This is useful for major config or native code changes to ensure a fresh build.

### Step 9: Import and use CleverTap React Native SDK APIs in your application

```
const CleverTap = require('clevertap-react-native');

CleverTap.recordEvent('testEvent');

CleverTap.setLocation(34.15, -118.2);
```

### Step 10: Testing Your Integration
To verify your CleverTap integration is working properly:

- Install and run your app
- Call the onUserLogin method with a test user profile
- Record a few test events
- Check the CleverTap dashboard to ensure the user profile and events are being tracked
- Test push notifications by sending a test campaign from the CleverTap dashboard

## 📣 Important Notes and Recommendations for Android

### File Locations
- **HMS Configuration File**: The `agconnect-services.json` file must be placed at the root level of your project's assets folder for HMS push integration to function correctly.
- **Notification Sound Files**: All custom notification sound files must be placed at the root level of your project's assets folder. These cannot be in subdirectories.
- **Other Files**: Files like `google-services.json` and notification icons can be placed in subdirectories within your assets folder if referenced properly in your app.json configuration.

### Google Services Configuration
- **google-services.json**: This file is required if you enable Firebase Cloud Messaging (`android.features.enablePush = true`). It must be placed in your project's assets folder and referenced in app.json using the `googleServicesFile` property.
- **Obtaining the File**: Download this file from your Firebase console project settings. Without a valid configuration, push notifications will not work correctly.
- **Testing**: After integration, send a test push from the CleverTap dashboard to verify proper setup.

### Huawei Push Services
- **agconnect-services.json**: Required if you enable Huawei Mobile Services push (`android.features.enableHmsPush = true`). This file must be placed at the root level of your project's assets folder.
- **No Explicit Reference Needed**: Unlike google-services.json, you don't need to reference this file in app.json, but it must be present in the assets folder.
- **AppGallery Connect**: Generate this file from the Huawei AppGallery Connect console for your application.

### Custom Notification Sounds
- **Sound File Formats**: Use .mp3, .wav, or .ogg files for notification sounds.
- **Asset Placement**: Place sound files at the root level of your assets folder. Subdirectories are not supported for sound files.
- **Channel Registration**: After the prebuild, you must register a notification channel with your custom sound in your application code:
  ```javascript
  CleverTap.createNotificationChannel(
   "channel_id",
   "Channel Name",
   "Channel Description",
   5, 
   true, 
   "sound_file.mp3" 
  );
  ```

### Custom Notification Icons

- **Icon Requirements:** Your notification icon should be an all-white PNG with transparent background, 96x96 pixels recommended.

- **Icon Configuration:** Set `android.notificationIcon` in the CleverTap plugin config:
    ```json
    "android": {
      "notificationIcon": "./assets/notification-icon.png"
    }
    ```

- **Expo 55+ Users:** The `notification.icon` field was removed from `app.json` in Expo SDK 55. You **must** use `android.notificationIcon` in the plugin config.

- **Expo 53/54 Users:** The legacy `notification.icon` field in `app.json` still works as a fallback, but we recommend migrating to `android.notificationIcon` for forward compatibility.

### Feature Dependencies

- **Push Templates:** To use push templates, `android.features.enablePush` must also be enabled. Push templates are **not supported** through custom implementations.

- **Media Support:**
Enable `android.features.enableMediaForInAppsInbox` for video content in in-app messages and app inbox.

## 🆕 Changelog

Refer to the [CleverTap Expo plugin Change Log](/CHANGELOG.md).

## 🎬 Sample App
To see a React Native Expo app running with the CleverTap SDK, check out our [sample app on GitHub](./ctDemoApp/).

## 📝 Feedback
We highly value your feedback to improve its stability and functionality. If you encounter any issues, have suggestions, or want to share your experience with the plugin, please:

1. Submit detailed bug reports through GitHub Issues
2. Include specific steps to reproduce any problems
3. Share your environment details (Expo version, React Native version, device information)
4. Suggest enhancements or features you'd like to see in future releases

Your input is crucial for the success of this plugin and will help us prepare for the stable release.

## ⁉️ Help and Questions?

 If you have questions or concerns, you can reach out to the CleverTap support team from the CleverTap Dashboard.
