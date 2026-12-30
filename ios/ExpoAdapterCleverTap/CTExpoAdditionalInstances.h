#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Creates the `additionalInstances` written by the config plugin as launch configs, then calls
 * CleverTapReactManager's launch method.
 *
 * Launch configs exist from clevertap-react-native 4.4.0. Their classes are looked up at runtime
 * so the plugin still compiles against older versions, where only the default account is created.
 * This lives in Objective-C because Swift in this pod does not see CleverTapInstanceConfig through
 * `import CleverTapSDK`, while the CleverTapSDK clang module does provide it.
 */
@interface CTExpoAdditionalInstances : NSObject

+ (void)applicationDidLaunchWithOptions:(nullable NSDictionary *)options;

/**
 * Whether the account can take a custom CleverTap ID. Like the SDK, which does not use a custom
 * ID given for an account that is not set up for one, the ID is then not saved either.
 */
+ (BOOL)isCustomIdAccount:(NSString *)accountId;

/**
 * Creates the `useCustomCleverTapId` account now, from its Info.plist entry and the given ID, so
 * JS needs no second config for the first run. Main thread only, like every instance creation
 * in clevertap-react-native. Returns YES when the account exists after the call.
 */
+ (BOOL)createCustomIdAccount:(NSString *)accountId cleverTapID:(NSString *)cleverTapID;

@end

NS_ASSUME_NONNULL_END
