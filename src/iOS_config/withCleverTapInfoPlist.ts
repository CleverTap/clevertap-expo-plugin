import {
  ConfigPlugin,
  withInfoPlist
} from "@expo/config-plugins";
import { CleverTapPluginProps } from "../../types/types";
import { CleverTapLog } from "../../support/CleverTapLog";
import { NotificationCategory } from "../../types/iOSTypes";
import { IOS_SUPPORTED_IDENTIFIERS } from "./IOSConstants";
import { getNativeAdditionalInstances, parseCustomIdentifiers, warnIfLaunchConfigsUnsupported } from "../additionalInstances";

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
    if (clevertapProps.customIdentifiers !== undefined) {
      const customIdentifiers = parseCustomIdentifiers(clevertapProps.customIdentifiers);
      // Match in any case like the Android SDK, and write the spelling the iOS SDK expects.
      // Unknown keys are left out, since the iOS SDK would drop them and save an empty list.
      const matchedIdentifiers = customIdentifiers
        .map((key) => IOS_SUPPORTED_IDENTIFIERS.find((supported) => supported.toLowerCase() === key.toLowerCase()))
        .filter((key): key is string => key !== undefined);
      const supportedIdentifiers = [...new Set(matchedIdentifiers)];
      if (matchedIdentifiers.length !== customIdentifiers.length) {
        CleverTapLog.error(`customIdentifiers "${customIdentifiers.join(',')}" has unsupported keys. Supported: ${IOS_SUPPORTED_IDENTIFIERS.join(", ")}`);
      }
      // An empty list would make the iOS SDK cache "" as the identity keys, so skip it.
      if (supportedIdentifiers.length > 0) {
        config.modResults.CleverTapIdentifiers = supportedIdentifiers;
        CleverTapLog.log(`Configuring app with custom identifiers: ${supportedIdentifiers.join(',')}`);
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
      CleverTapLog.log(`Configuring additional instances: ${additionalInstances.map(instance => instance.accountId).join(', ')}`);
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