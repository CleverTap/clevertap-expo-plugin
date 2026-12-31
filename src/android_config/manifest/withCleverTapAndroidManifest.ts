import { AndroidConfig, ConfigPlugin, withAndroidManifest } from 'expo/config-plugins';
import { ExpoConfig } from 'expo/config';
import { CleverTapPluginProps } from '../../../types/types';
import { CleverTapLog } from "../../../support/CleverTapLog";
import { describeAdditionalInstance, getNativeAdditionalInstances,parseCustomIdentifiers, warnIfLaunchConfigsUnsupported } from '../../additionalInstances';


// Using helpers keeps error messages unified and helps cut down on XML format changes.
const { addMetaDataItemToMainApplication, getMainApplicationOrThrow, removeMetaDataItemFromMainApplication } = AndroidConfig.Manifest;
const { addPermission, removePermissions } = AndroidConfig.Permissions
const FCM_SERVICE_NAME = 'com.clevertap.android.sdk.pushnotification.fcm.FcmMessageListenerService';
const CT_INTENT_SERVICE_NAME = 'com.clevertap.android.sdk.pushnotification.CTNotificationIntentService';
const ADDITIONAL_INSTANCES_KEY = 'expo.modules.clevertap.ADDITIONAL_INSTANCES';
const HMS_MANIFEST_ENTRY ='hps,hps_token,com.clevertap.android.hms.HmsPushProvider,com.huawei.hms.push.HmsMessageService';

export const withCleverTapAndroidManifest: ConfigPlugin<CleverTapPluginProps> = (config, props) => {
    return withAndroidManifest(config, async config => {
        // Modifiers can be async, but try to keep them fast.
        warnIfLaunchConfigsUnsupported(config.modRequest.projectRoot, props);
        config.modResults = await setManifestConfigAsync(config, config.modResults, props);
        return config;
    });
};

async function setManifestConfigAsync(
    config: ExpoConfig, androidManifest: AndroidConfig.Manifest.AndroidManifest, props: CleverTapPluginProps): Promise<AndroidConfig.Manifest.AndroidManifest> {
    // Get the <application /> tag and assert if it doesn't exist.
    const mainApplication = getMainApplicationOrThrow(androidManifest);
    // Add all metadata configurations
    METADATA_CONFIGS.forEach(metadataConfig => {
        handleMetadata(mainApplication, androidManifest, metadataConfig, props, config);
    });

    // Add FCM service if push is enabled
    if (props.android?.features?.enablePush) {
        addFCMService(mainApplication);
        addCTNotificationIntentService(mainApplication);
    } else {
        removeFCMService(mainApplication);
        removeCTNotificationIntentService(mainApplication);
    }

    return androidManifest;
}

interface MetadataConfig {
    key: string;
    getValue: (props: CleverTapPluginProps, config?: ExpoConfig) => string | undefined;
    onAdd?: (props: CleverTapPluginProps, androidManifest: AndroidConfig.Manifest.AndroidManifest) => void;
    onRemove?: (androidManifest: AndroidConfig.Manifest.AndroidManifest) => void;
}

const METADATA_CONFIGS: MetadataConfig[] = [
    {
        key: 'CLEVERTAP_ACCOUNT_ID',
        getValue: (props) => props.accountId
    },
    {
        key: 'CLEVERTAP_TOKEN',
        getValue: (props) => props.accountToken
    },
    {
        key: 'CLEVERTAP_REGION',
        getValue: (props) => props.accountRegion
    },
    {
        key: 'CLEVERTAP_USE_GOOGLE_AD_ID',
        getValue: (props) => props.android?.features?.enableGoogleAdId ? "1" : undefined,
        onAdd: (_, androidManifest) => {
            const permissionExists = androidManifest.manifest?.['uses-permission']?.some(
                permission => permission.$?.['android:name'] === "com.google.android.gms.permission.AD_ID"
            );
            if (!permissionExists) {
                addPermission(androidManifest, "com.google.android.gms.permission.AD_ID");
            }
        },
        onRemove: (androidManifest) => {
            removePermissions(androidManifest, ["com.google.android.gms.permission.AD_ID"])
        }
    },
    {
        key: 'CLEVERTAP_IDENTIFIER',
        // Same split as iOS. The Android SDK splits on commas only and does not trim,
        // so "Email, Phone" or "Email Phone" would lose Phone there.
        getValue: (props) => {
            const identityKeys = props.customIdentifiers ? parseCustomIdentifiers(props.customIdentifiers) : [];
            return identityKeys.length > 0 ? identityKeys.join(',') : undefined;
        }
    },
    {
        // Read by CleverTapReactApplicationLifecycleListener and turned into launch configs.
        key: ADDITIONAL_INSTANCES_KEY,
        getValue: (props) => {
            const instances = getNativeAdditionalInstances(props, 'android');
            instances.forEach(instance =>
                CleverTapLog.log(`Configuring additional instance (Android) ${describeAdditionalInstance(instance)}`));
            return instances.length > 0 ? JSON.stringify(instances) : undefined;
        }
    },
    {
        key: 'CLEVERTAP_NOTIFICATION_ICON',
        getValue: (props, config) => {
            // Prefer plugin config (Expo 55+ where notification.icon was removed from app.json)
            if (props.android?.notificationIcon) return 'notification_icon';
            // Fallback: legacy config.notification.icon (Expo 53/54)
            if ((config as any)?.notification?.icon) return 'notification_icon';
            return undefined;
        }
    },
    {
        key: 'CLEVERTAP_BACKGROUND_SYNC',
        getValue: (props) => props.android?.backgroundSync
    },
    {
        key: 'CLEVERTAP_DEFAULT_CHANNEL_ID',
        getValue: (props) => props.android?.defaultNotificationChannelId
    },
    {
        key: 'CLEVERTAP_INAPP_EXCLUDE',
        getValue: (props) => props.android?.inAppExcludeActivities
    },
    {
        key: 'CLEVERTAP_PROXY_DOMAIN',
        getValue: (props) => props.proxyDomain
    },
    {
        key: 'CLEVERTAP_SPIKY_PROXY_DOMAIN',
        getValue: (props) => props.spikyProxyDomain
    },
    {
        key: 'CLEVERTAP_ENCRYPTION_LEVEL',
        getValue: (props) => props.encryptionLevel?.toString()
    },
    {
        key: 'CLEVERTAP_SSL_PINNING',
        getValue: (props) => props.android?.sslPinning?.toString()
    },
    {
        key: 'CLEVERTAP_HANDSHAKE_DOMAIN',
        getValue: (props) => props.handshakeDomain
    },
    {
        key: 'CLEVERTAP_DISABLE_APP_LAUNCHED',
        getValue: (props) => typeof props.disableAppLaunchedEvent !== 'undefined' ? 
        (props.disableAppLaunchedEvent ? "1" : "0") : 
        undefined
    },
    {
        key: 'CLEVERTAP_PROVIDER_1',
        getValue: (props) => props.android?.features?.enableHmsPush ? HMS_MANIFEST_ENTRY : undefined
    },
    {
        key: 'CLEVERTAP_ENCRYPTION_IN_TRANSIT',
        getValue: (props) => props.encryptionInTransit ? "1" : undefined
    },
    {
        key: 'CLEVERTAP_INAPP_FRAGMENTLESS_BANNERS',
        getValue: (props) => props.android?.inAppFragmentlessBanners ? "1" : undefined
    }
];

const handleMetadata = (
    mainApplication: AndroidConfig.Manifest.ManifestApplication,
    androidManifest: AndroidConfig.Manifest.AndroidManifest,
    metaDataConfig: MetadataConfig,
    props: CleverTapPluginProps,
    expoConfig?: ExpoConfig
) => {
    const value = metaDataConfig.getValue(props, expoConfig);
    if (value) {
        addMetaDataItemToMainApplication(mainApplication, metaDataConfig.key, value);
        metaDataConfig.onAdd?.(props, androidManifest);
    } else {
        removeMetaDataItemFromMainApplication(mainApplication, metaDataConfig.key);
        metaDataConfig.onRemove?.(androidManifest);
    }
};

const addFCMService = (mainApplication: AndroidConfig.Manifest.ManifestApplication) => {
     
    mainApplication.service = mainApplication.service || [];
    
    const serviceExists = mainApplication.service.some(service => 
        service.$?.['android:name'] === FCM_SERVICE_NAME
    );

    if (!serviceExists) {
        mainApplication.service.push({
            $: {
                'android:name': FCM_SERVICE_NAME,
                'android:exported': 'true'
            },
            'intent-filter': [{
                action: [{
                    $: {
                        'android:name': 'com.google.firebase.MESSAGING_EVENT'
                    }
                }]
            }]
        });
        CleverTapLog.log('Added FCM Message Listener Service to AndroidManifest.xml');
    } else {
        CleverTapLog.log('FCM Message Listener Service already exists in AndroidManifest.xml');
    }
};

const removeFCMService = (mainApplication: AndroidConfig.Manifest.ManifestApplication) => {
    
    if (mainApplication.service) {
        mainApplication.service = mainApplication.service.filter(service => 
            service.$?.['android:name'] !== FCM_SERVICE_NAME
        );
        CleverTapLog.log('Removed FCM Message Listener Service from AndroidManifest.xml');
    }
};

const addCTNotificationIntentService = (mainApplication: AndroidConfig.Manifest.ManifestApplication) => {
    
    mainApplication.service = mainApplication.service || [];
    
    const serviceExists = mainApplication.service.some(service => 
        service.$?.['android:name'] === CT_INTENT_SERVICE_NAME
    );

    if (!serviceExists) {
        mainApplication.service.push({
            $: {
                'android:name': CT_INTENT_SERVICE_NAME,
                'android:exported': 'false'
            },
            'intent-filter': [{
                action: [{
                    $: {
                        'android:name': 'com.clevertap.PUSH_EVENT'
                    }
                }]
            }]
        });
        CleverTapLog.log('Added CT Notification Intent Service to AndroidManifest.xml');
    } else {
        CleverTapLog.log('CT Notification Intent Service already exists in AndroidManifest.xml');
    }
};

const removeCTNotificationIntentService = (mainApplication: AndroidConfig.Manifest.ManifestApplication) => {
    
    if (mainApplication.service) {
        mainApplication.service = mainApplication.service.filter(service => 
            service.$?.['android:name'] !== CT_INTENT_SERVICE_NAME
        );
        CleverTapLog.log('Removed CT Notification Intent Service from AndroidManifest.xml');
    }
};