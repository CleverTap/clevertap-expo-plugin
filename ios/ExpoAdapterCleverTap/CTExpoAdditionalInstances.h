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

@end

NS_ASSUME_NONNULL_END
