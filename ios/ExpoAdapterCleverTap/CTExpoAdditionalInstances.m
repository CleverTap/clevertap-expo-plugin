#import "CTExpoAdditionalInstances.h"

@import CleverTapSDK;
@import CleverTapReact;

// The 4.4.0 API surface, declared here instead of imported so this file compiles against
// clevertap-react-native versions that do not have it.
@protocol CTExpoReactLaunchConfig <NSObject>
- (instancetype)initWithConfig:(CleverTapInstanceConfig *)config
                   cleverTapID:(nullable NSString *)cleverTapID;
@end

@protocol CTExpoReactManagerLaunchConfigs <NSObject>
- (void)applicationDidLaunchWithOptions:(NSDictionary *)options
                          launchConfigs:(NSArray *)launchConfigs;
@end

static NSString *const kPlistKey = @"CTExpoAdditionalInstances";
// Written by LaunchCleverTapIds.swift when the app calls setLaunchCleverTapId.
static NSString *const kLaunchCleverTapIdsKey = @"CTExpoLaunchCleverTapIds";
static NSString *const kLaunchConfigClassName = @"CleverTapReactLaunchConfig";

/// The value when it is a string with non-whitespace content, otherwise nil.
static NSString *CTExpoNonBlank(id value) {
    if (![value isKindOfClass:[NSString class]]) {
        return nil;
    }
    NSString *trimmed = [value stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    return trimmed.length > 0 ? value : nil;
}

/// Keeps the app group copy of a saved custom ID in step, for an ID saved before the app group
/// was set up. LaunchCleverTapIds.swift writes the same key in setLaunchCleverTapId.
static void CTExpoShareCleverTapId(NSString *accountId, NSString *cleverTapID) {
    NSString *appGroup = CTExpoNonBlank([[NSBundle mainBundle] objectForInfoDictionaryKey:@"CTExpoPushAppGroup"]);
    if (appGroup == nil) {
        return;
    }
    NSUserDefaults *shared = [[NSUserDefaults alloc] initWithSuiteName:appGroup];
    NSString *key = [@"CTCleverTapId_" stringByAppendingString:accountId];
    if (![cleverTapID isEqualToString:[shared stringForKey:key]]) {
        [shared setObject:cleverTapID forKey:key];
    }
}

static NSNumber *CTExpoNumber(id value) {
    return [value isKindOfClass:[NSNumber class]] ? value : nil;
}

@implementation CTExpoAdditionalInstances

+ (void)applicationDidLaunchWithOptions:(NSDictionary *)options {
    CleverTapReactManager *manager = [CleverTapReactManager sharedInstance];
    NSArray *entries = [[NSBundle mainBundle] objectForInfoDictionaryKey:kPlistKey];
    if (![entries isKindOfClass:[NSArray class]] || entries.count == 0) {
        [manager applicationDidLaunchWithOptions:options];
        return;
    }

    Class launchConfigClass = NSClassFromString(kLaunchConfigClassName);
    BOOL supported = launchConfigClass != nil
        && [launchConfigClass instancesRespondToSelector:@selector(initWithConfig:cleverTapID:)]
        && [manager respondsToSelector:@selector(applicationDidLaunchWithOptions:launchConfigs:)];
    if (!supported) {
        NSLog(@"clevertap-expo-plugin: additionalInstances need clevertap-react-native 4.4.0 or later, only the default account is created");
        [manager applicationDidLaunchWithOptions:options];
        return;
    }

    NSDictionary *savedIds = [[NSUserDefaults standardUserDefaults] dictionaryForKey:kLaunchCleverTapIdsKey];
    NSMutableArray *launchConfigs = [NSMutableArray arrayWithCapacity:entries.count];
    [entries enumerateObjectsUsingBlock:^(id entry, NSUInteger index, BOOL *stop) {
        CleverTapInstanceConfig *config = [entry isKindOfClass:[NSDictionary class]] ? [self configFromEntry:entry] : nil;
        if (config == nil) {
            NSLog(@"clevertap-expo-plugin: Skipping additional instance at index %lu, accountId and accountToken are required",
                  (unsigned long)index);
            return;
        }

        // A custom ID is only known once the app has handed it over with setLaunchCleverTapId.
        // Until then the account is not created at launch; the app creates it from JS.
        NSString *cleverTapID = nil;
        if ([CTExpoNumber(entry[@"useCustomCleverTapId"]) boolValue]) {
            cleverTapID = CTExpoNonBlank(savedIds[config.accountId]);
            if (cleverTapID == nil) {
                NSLog(@"clevertap-expo-plugin: No CleverTap ID saved for '%@' yet, not creating it at launch. "
                      "Call setLaunchCleverTapId and create it from JS with createInstance for this run", config.accountId);
                return;
            }
            config.useCustomCleverTapId = YES;
            CTExpoShareCleverTapId(config.accountId, cleverTapID);
        }

        id<CTExpoReactLaunchConfig> launchConfig = [launchConfigClass alloc];
        [launchConfigs addObject:[launchConfig initWithConfig:config cleverTapID:cleverTapID]];
    }];

    [(id<CTExpoReactManagerLaunchConfigs>)manager applicationDidLaunchWithOptions:options
                                                                    launchConfigs:launchConfigs];
}

+ (nullable CleverTapInstanceConfig *)configFromEntry:(NSDictionary *)entry {
    NSString *accountId = CTExpoNonBlank(entry[@"accountId"]);
    NSString *accountToken = CTExpoNonBlank(entry[@"accountToken"]);
    if (accountId == nil || accountToken == nil) {
        return nil;
    }
    NSString *region = CTExpoNonBlank(entry[@"accountRegion"]);
    NSString *proxyDomain = CTExpoNonBlank(entry[@"proxyDomain"]);
    NSString *spikyProxyDomain = CTExpoNonBlank(entry[@"spikyProxyDomain"]);

    // Region and proxy are constructor-only on iOS and cannot be combined. Same branching as
    // clevertap-react-native's createInstance.
    CleverTapInstanceConfig *config;
    if (region != nil) {
        if (proxyDomain != nil || spikyProxyDomain != nil) {
            NSLog(@"clevertap-expo-plugin: %@: iOS cannot combine accountRegion with proxyDomain/spikyProxyDomain; region applied, proxy settings ignored", accountId);
        }
        config = [[CleverTapInstanceConfig alloc] initWithAccountId:accountId accountToken:accountToken accountRegion:region];
    } else if (proxyDomain != nil && spikyProxyDomain != nil) {
        config = [[CleverTapInstanceConfig alloc] initWithAccountId:accountId accountToken:accountToken
                                                        proxyDomain:proxyDomain spikyProxyDomain:spikyProxyDomain];
    } else if (proxyDomain != nil) {
        config = [[CleverTapInstanceConfig alloc] initWithAccountId:accountId accountToken:accountToken proxyDomain:proxyDomain];
    } else {
        if (spikyProxyDomain != nil) {
            NSLog(@"clevertap-expo-plugin: %@: spikyProxyDomain requires proxyDomain; ignored", accountId);
        }
        config = [[CleverTapInstanceConfig alloc] initWithAccountId:accountId accountToken:accountToken];
    }

    NSString *handshakeDomain = CTExpoNonBlank(entry[@"handshakeDomain"]);
    if (handshakeDomain != nil) {
        config.handshakeDomain = handshakeDomain;
    }
    NSArray *identityKeys = entry[@"identityKeys"];
    if ([identityKeys isKindOfClass:[NSArray class]] && identityKeys.count > 0) {
        config.identityKeys = identityKeys;
    }
    NSNumber *logLevel = CTExpoNumber(entry[@"logLevel"]);
    if (logLevel != nil) {
        // iOS has no verbose level: anything above info is debug, anything below is off.
        NSInteger level = logLevel.integerValue;
        config.logLevel = level < 0 ? CleverTapLogOff : (level == 0 ? CleverTapLogInfo : CleverTapLogDebug);
    }
    NSNumber *encryptionLevel = CTExpoNumber(entry[@"encryptionLevel"]);
    if (encryptionLevel != nil && encryptionLevel.intValue >= CleverTapEncryptionNone && encryptionLevel.intValue <= CleverTapEncryptionHigh) {
        config.encryptionLevel = (CleverTapEncryptionLevel)encryptionLevel.intValue;
    }
    NSNumber *analyticsOnly = CTExpoNumber(entry[@"analyticsOnly"]);
    if (analyticsOnly != nil) {
        config.analyticsOnly = analyticsOnly.boolValue;
    }
    NSNumber *enablePersonalization = CTExpoNumber(entry[@"enablePersonalization"]);
    if (enablePersonalization != nil) {
        config.enablePersonalization = enablePersonalization.boolValue;
    }
    NSNumber *disableAppLaunchedEvent = CTExpoNumber(entry[@"disableAppLaunchedEvent"]);
    if (disableAppLaunchedEvent != nil) {
        config.disableAppLaunchedEvent = disableAppLaunchedEvent.boolValue;
    }
    NSNumber *encryptionInTransit = CTExpoNumber(entry[@"encryptionInTransit"]);
    if (encryptionInTransit != nil) {
        config.encryptionInTransitEnabled = encryptionInTransit.boolValue;
    }
    NSNumber *disableIDFV = CTExpoNumber(entry[@"disableIDFV"]);
    if (disableIDFV != nil) {
        config.disableIDFV = disableIDFV.boolValue;
    }
    NSNumber *enableFileProtection = CTExpoNumber(entry[@"enableFileProtection"]);
    if (enableFileProtection != nil) {
        config.enableFileProtection = enableFileProtection.boolValue;
    }
    return config;
}

@end
