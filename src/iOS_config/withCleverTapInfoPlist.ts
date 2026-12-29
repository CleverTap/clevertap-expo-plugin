import {
  ConfigPlugin,
  withInfoPlist
} from "@expo/config-plugins";
import { CleverTapPluginProps } from "../../types/types";
import { CleverTapLog } from "../../support/CleverTapLog";
import { NotificationCategory } from "../../types/iOSTypes";
import { describeAdditionalInstance, getNativeAdditionalInstances,parseCustomIdentifiers, toIosIdentityKeys, warnIfLaunchConfigsUnsupported } from "../additionalInstances";

interface NotificationProps {
  [key: string]: any;  // Allow dynamic keys with any value type
}

/**
* Add CleverTap credentials in Info.plist
*/
export const withCleverTapInfoPlist: ConfigPlugin<CleverTapPluginProps> = (
  config,
  clevertapProps
) => {
  return withInfoPlist(config, (config) => {
    config.modResults.CleverTapAccountID = clevertapProps.accountId;
    config.modResults.CleverTapToken = clevertapProps.accountToken;

    if (clevertapProps.accountRegion) {
      config.modResults.CleverTapRegion = clevertapProps.accountRegion;
      CleverTapLog.log(`Configuring app with region code: ${clevertapProps.accountRegion}`);
    }
    if (clevertapProps.proxyDomain) {
      config.modResults.CleverTapProxyDomain = clevertapProps.proxyDomain;
      CleverTapLog.log(`Configuring app with proxyDomain: ${clevertapProps.proxyDomain}`);
    }
    if (clevertapProps.spikyProxyDomain) {
      config.modResults.CleverTapSpikyProxyDomain = clevertapProps.spikyProxyDomain;
      CleverTapLog.log(`Configuring app with spikyProxyDomain: ${clevertapProps.spikyProxyDomain}`);
    }
    // `!= null` so a null value is skipped like a missing one, as before.
    if (clevertapProps.customIdentifiers != null) {
      const customIdentifiers = parseCustomIdentifiers(clevertapProps.customIdentifiers);
      // Unknown keys are left out, since the iOS SDK would drop them and save an empty list.
      const supportedIdentifiers = toIosIdentityKeys(customIdentifiers);
      // An empty list would make the iOS SDK cache "" as the identity keys, so skip it.
      if (supportedIdentifiers.length > 0) {
        config.modResults.CleverTapIdentifiers = supportedIdentifiers;
        CleverTapLog.log(`Configuring app with custom identifiers: ${supportedIdentifiers.join(", ")}`);
      } else {
        // No valid key. Remove a value left by an earlier prebuild, so Info.plist matches the config.
        delete config.modResults.CleverTapIdentifiers;
        CleverTapLog.error(`customIdentifiers "${clevertapProps.customIdentifiers}" has no supported key. CleverTapIdentifiers was not written to Info.plist.`);
      }
    }
    if (clevertapProps.disableAppLaunchedEvent) {
      config.modResults.CleverTapDisableAppLaunched = clevertapProps.disableAppLaunchedEvent;
      CleverTapLog.log(`Disabling the "App Launched" event reporting`);
    }
    // Compare against undefined so level 0 (None) is still written to the plist.
    if (clevertapProps.encryptionLevel !== undefined) {
      config.modResults.CleverTapEncryptionLevel = clevertapProps.encryptionLevel;
      CleverTapLog.log(`Configuring app with encryption level: ${clevertapProps.encryptionLevel}`);
    }
    if (clevertapProps.encryptionInTransit) {
      config.modResults.CleverTapEncryptionInTransitEnabled = clevertapProps.encryptionInTransit;
      CleverTapLog.log(`Configuring app with encryptionInTransit value: ${clevertapProps.encryptionInTransit}`);
    }
    if (clevertapProps.ios?.disableIDFV) {
      config.modResults.CleverTapDisableIDFV = clevertapProps.ios?.disableIDFV;
      CleverTapLog.log(`Disabling generation of CleverTap ID basis IDFV value.`);
    }
    if (clevertapProps.handshakeDomain) {
      config.modResults.CleverTapHandshakeDomain = clevertapProps.handshakeDomain;
      CleverTapLog.log(`Configuring app with handshake domain value: ${clevertapProps.handshakeDomain}`);
    }
    if (clevertapProps.ios?.enableFileProtection) {
      config.modResults.CleverTapEnableFileProtection = clevertapProps.ios?.enableFileProtection;
      CleverTapLog.log(`Configuring app with file protection value: ${clevertapProps.ios?.enableFileProtection}`);
    }

    //CTExpo internal props
    // Read by CleverTapAppDelegate and turned into launch configs.
    const additionalInstances = getNativeAdditionalInstances(clevertapProps, 'ios');
    warnIfLaunchConfigsUnsupported(config.modRequest.projectRoot, clevertapProps);
    if (additionalInstances.length > 0) {
      config.modResults.CTExpoAdditionalInstances = additionalInstances;
      additionalInstances.forEach(instance =>
        CleverTapLog.log(`Configuring additional instance (iOS) ${describeAdditionalInstance(instance)}`));
    } else {
      delete config.modResults.CTExpoAdditionalInstances;
    }

    config.modResults.CTExpoLogLevel = clevertapProps.logLevel ?? -1;
    CleverTapLog.log(`Configuring CleverTap SDK logging value: ${clevertapProps.logLevel}`);

    if (!config.modResults.CTExpoNotificationProps) {
      config.modResults.CTExpoNotificationProps = {};
    }

    if (clevertapProps.ios?.notifications?.iosPushAppGroup != null) {
      const iosPushAppGroup = clevertapProps.ios?.notifications?.iosPushAppGroup;
      config.modResults.CTExpoPushAppGroup = iosPushAppGroup;
      CleverTapLog.log(`Configuring App group value:  ${iosPushAppGroup}`);
    }

    if (clevertapProps.ios?.notifications?.enablePushInForeground) {
      const enablePushInForeground = clevertapProps.ios?.notifications?.enablePushInForeground;

      // Add or update the NotificationProps key with your value
      (config.modResults.CTExpoNotificationProps as NotificationProps)[
        "EnablePushInForeground"
      ] = enablePushInForeground;
      CleverTapLog.log(`Configuring app to hanlde push in foreground: ${JSON.stringify(enablePushInForeground)}`);
    }

    if (clevertapProps.ios?.notifications?.notificationCategories != null) {
      const notificationCategories = clevertapProps.ios?.notifications?.notificationCategories as [NotificationCategory];

      (config.modResults.CTExpoNotificationProps as NotificationProps)[
        "NotificationCategories"
      ] = notificationCategories;
      CleverTapLog.log(`Configuring app to hanlde notification categories: ${JSON.stringify(notificationCategories)}`);
    }

    if (clevertapProps.ios?.enableURLDelegateChannels != null) {
      const enableURLDelegateChannels = clevertapProps.ios?.enableURLDelegateChannels;
      config.modResults.CTExpoURLDelegateChannels = enableURLDelegateChannels as [number];
      CleverTapLog.log(`Configuring app to hanlde url delegate for these channels: ${JSON.stringify(enableURLDelegateChannels)}`);
    }

    return config;
  });
};