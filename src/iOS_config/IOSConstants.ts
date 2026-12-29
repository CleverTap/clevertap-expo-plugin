export const DEFAULT_BUNDLE_VERSION = '1';
export const DEFAULT_BUNDLE_SHORT_VERSION = '1.0';
export const TARGET_PODFILE_REGEX = /clevertap-react-native/;
// CleverTap iOS SDK 7.9.2 and later are published only to CleverTap's specs repo, not CocoaPods
// trunk. The CDN line stays because third-party pods still come from trunk.
export const CLEVERTAP_PODSPECS_SOURCE = "https://github.com/CleverTap/podspecs.git";
export const PODFILE_SOURCES_SNIPPET = `source '${CLEVERTAP_PODSPECS_SOURCE}'
source 'https://cdn.cocoapods.org/'
`;
export const GROUP_IDENTIFIER_TEMPLATE_REGEX = /{{GROUP_IDENTIFIER}}/gm;
export const BUNDLE_SHORT_VERSION_TEMPLATE_REGEX = /{{BUNDLE_SHORT_VERSION}}/gm;
export const BUNDLE_VERSION_TEMPLATE_REGEX = /{{BUNDLE_VERSION}}/gm;


//iOS Notification Service Extension
export const NSE_TARGET_NAME = "NotificationService";
export const NSE_SOURCE_FILE = "NotificationService.swift"
export const NSE_EXT_FILES = [
  `${NSE_TARGET_NAME}-Info.plist`,
  `${NSE_TARGET_NAME}.entitlements`
];
export const NSE_PODFILE_SNIPPET = `
target 'NotificationService' do
pod 'CleverTap-iOS-SDK', :modular_headers => true
pod 'CTNotificationService', :modular_headers => true
use_frameworks! :linkage => podfile_properties['ios.useFrameworks'].to_sym if podfile_properties['ios.useFrameworks']
end`;
export const NSE_PODFILE_REGEX = /target 'NotificationService'/;

//iOS Notification Content Extension
export const NCE_TARGET_NAME = "NotificationContent";
export const NCE_PODFILE_SNIPPET = `
target 'NotificationContent' do
pod 'CleverTap-iOS-SDK', :modular_headers => true
pod 'CTNotificationContent'
use_frameworks! :linkage => podfile_properties['ios.useFrameworks'].to_sym if podfile_properties['ios.useFrameworks']
end`;
export const NCE_SOURCE_FILE = "NotificationViewController.swift"
export const NCE_EXT_FILES = [
  `MainInterface.storyboard`,
  `${NCE_TARGET_NAME}.entitlements`,
  `${NCE_TARGET_NAME}-Info.plist`
];
export const NCE_PODFILE_REGEX = /target 'NotificationContent'/;

// Identity keys in the exact spelling the CleverTap iOS SDK expects in `CleverTapIdentifiers`.
export const IOS_SUPPORTED_IDENTIFIERS = ["Identity", "Email", "Phone"];
