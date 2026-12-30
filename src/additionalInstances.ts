import * as fs from 'fs';
import { CleverTapAdditionalInstance, CleverTapPluginProps } from '../types/types';
import { CleverTapLog } from '../support/CleverTapLog';
import { IOS_SUPPORTED_IDENTIFIERS } from './iOS_config/IOSConstants';

/**
 * One extra account as the native code reads it at launch. Keys match the app.json keys,
 * except `customIdentifiers` which is split into `identityKeys`, and the platform blocks
 * which are flattened into the payload of their own platform only.
 */
export type NativeAdditionalInstance = { [key: string]: string | number | boolean | string[] };

const STRING_KEYS = ['accountRegion', 'proxyDomain', 'spikyProxyDomain', 'handshakeDomain'] as const;
const BOOLEAN_KEYS = ['disableAppLaunchedEvent', 'encryptionInTransit', 'analyticsOnly', 'enablePersonalization', 'useCustomCleverTapId'] as const;
const PLATFORM_BOOLEAN_KEYS = {
    android: ['useGoogleAdId', 'backgroundSync'],
    ios: ['disableIDFV', 'enableFileProtection'],
} as const;
const KNOWN_KEYS: readonly string[] = ['accountId', 'accountToken', ...STRING_KEYS, ...BOOLEAN_KEYS,
    'logLevel', 'encryptionLevel', 'customIdentifiers', 'android', 'ios'];

// Names `createInstance` uses in JS, or keys put at the wrong level, and what to write here.
const KEY_HINTS: { [key: string]: string } = {
    region: 'Use "accountRegion".',
    identityKeys: 'Use "customIdentifiers".',
    cleverTapId: 'Set "useCustomCleverTapId": true and pass the ID at runtime with setLaunchCleverTapId.',
    useGoogleAdId: 'Put it inside "android".',
    backgroundSync: 'Put it inside "android".',
    disableIDFV: 'Put it inside "ios".',
    enableFileProtection: 'Put it inside "ios".',
};

function keyHint(key: string, known: readonly string[]): string {
    const sameLetters = known.find(knownKey => knownKey.toLowerCase() === key.toLowerCase());
    if (sameLetters) {
        return ` Did you mean "${sameLetters}"?`;
    }
    return KEY_HINTS[key] ? ` ${KEY_HINTS[key]}` : '';
}

// A misspelled key would be dropped silently, e.g. useCustomClevertapId or region.
function assertKnownKeys(keys: string[], known: readonly string[], field: (key: string) => string): void {
    for (const key of keys) {
        if (!known.includes(key)) {
            throw new Error(`${field(key)} is not a known key.${keyHint(key, known)} Known keys: ${known.join(', ')}`);
        }
    }
}

/**
 * One prebuild log line per extra account: what the native code will apply. Never the token.
 */
export function describeAdditionalInstance(instance: NativeAdditionalInstance): string {
    const settings = Object.keys(instance)
        .filter(key => key !== 'accountId' && key !== 'accountToken')
        .map(key => `${key}=${Array.isArray(instance[key]) ? (instance[key] as string[]).join(',') : instance[key]}`);
    return `${instance.accountId}: ${settings.length > 0 ? settings.join(', ') : 'no optional keys set'}`;
}

/**
 * Turns a `customIdentifiers` value into identity keys. Accepts an array such as
 * ["Email", "Phone"] or a string such as "Email,Phone". Commas are the documented string
 * separator; spaces are accepted too because the iOS side used to split on them. Array items
 * are split the same way, so ["Email,Phone"] still gives two keys.
 * Throws if the value is neither a string nor an array of strings.
 */
export function parseCustomIdentifiers(value: unknown, field = 'customIdentifiers'): string[] {
    const isStringArray = Array.isArray(value) && value.every(item => typeof item === 'string');
    if (typeof value !== 'string' && !isStringArray) {
        throw new Error(`CleverTap ${field} must be a string or an array of strings`);
    }
    const parts: string[] = typeof value === 'string' ? [value] : (value as string[]);
    return parts
        .reduce<string[]>((keys, part) => keys.concat(part.split(/[\s,]+/)), [])
        .filter(key => key !== '');
}

/**
 * The iOS SDK only accepts the exact spelling of an identity key and drops the rest without
 * a log. Match in any case like the Android SDK and return the spelling iOS expects.
 */
export function toIosIdentityKeys(keys: string[], field = 'customIdentifiers', logUnsupported = true): string[] {
    const matched = keys
        .map(key => IOS_SUPPORTED_IDENTIFIERS.find(supported => supported.toLowerCase() === key.toLowerCase()))
        .filter((key): key is string => key !== undefined);
    if (logUnsupported && matched.length !== keys.length) {
        CleverTapLog.error(`${field} "${keys.join(',')}" has unsupported keys. Supported: ${IOS_SUPPORTED_IDENTIFIERS.join(', ')}`);
    }
    return [...new Set(matched)];
}

/**
 * Throws on any invalid extra account, so a bad config fails `expo prebuild` instead of
 * being skipped silently at app launch.
 */
export function validateAdditionalInstances(props: CleverTapPluginProps): void {
    const instances = props.additionalInstances;
    if (instances === undefined || instances === null) {
        return;
    }
    if (!Array.isArray(instances)) {
        throw new Error('CleverTap additionalInstances must be an array');
    }

    const seen = new Set<string>([props.accountId]);
    instances.forEach((instance, index) => {
        const field = (key: string) => `CleverTap additionalInstances[${index}].${key}`;
        if (typeof instance !== 'object' || instance === null || Array.isArray(instance)) {
            throw new Error(`CleverTap additionalInstances[${index}] must be an object`);
        }
        assertKnownKeys(Object.keys(instance), KNOWN_KEYS, field);
        if (typeof instance.accountId !== 'string' || instance.accountId.trim() === '') {
            throw new Error(`${field('accountId')} must be a non-empty string`);
        }
        // An id with an outer space is written as it is, and then matches no push or link account id.
        if (instance.accountId !== instance.accountId.trim()) {
            throw new Error(`${field('accountId')} "${instance.accountId}" must not start or end with a space`);
        }
        if (typeof instance.accountToken !== 'string' || instance.accountToken.trim() === '') {
            throw new Error(`${field('accountToken')} must be a non-empty string`);
        }
        if (seen.has(instance.accountId)) {
            throw new Error(`${field('accountId')} "${instance.accountId}" is the default account or is listed twice`);
        }
        seen.add(instance.accountId);

        for (const key of STRING_KEYS) {
            if (instance[key] !== undefined && typeof instance[key] !== 'string') {
                throw new Error(`${field(key)} must be a string`);
            }
        }
        if (instance.customIdentifiers !== undefined) {
            parseCustomIdentifiers(instance.customIdentifiers, `additionalInstances[${index}].customIdentifiers`);
        }
        for (const key of BOOLEAN_KEYS) {
            if (instance[key] !== undefined && typeof instance[key] !== 'boolean') {
                throw new Error(`${field(key)} must be a boolean`);
            }
        }
        if (instance.logLevel !== undefined && !Number.isInteger(instance.logLevel)) {
            throw new Error(`${field('logLevel')} must be an integer`);
        }
        if (instance.encryptionLevel !== undefined && ![0, 1, 2].includes(instance.encryptionLevel as number)) {
            throw new Error(`${field('encryptionLevel')} must be 0, 1 or 2`);
        }
        for (const platform of ['android', 'ios'] as const) {
            const block = instance[platform] as { [key: string]: unknown } | undefined;
            if (block === undefined) {
                continue;
            }
            if (typeof block !== 'object' || block === null || Array.isArray(block)) {
                throw new Error(`${field(platform)} must be an object`);
            }
            assertKnownKeys(Object.keys(block), PLATFORM_BOOLEAN_KEYS[platform], key => field(`${platform}.${key}`));
            for (const key of PLATFORM_BOOLEAN_KEYS[platform]) {
                if (block[key] !== undefined && typeof block[key] !== 'boolean') {
                    throw new Error(`${field(`${platform}.${key}`)} must be a boolean`);
                }
            }
        }
    });
}

/**
 * Builds the list the native code of `platform` reads. Returns an empty list when no extra
 * accounts are configured. Assumes `validateAdditionalInstances` already ran.
 */
export function getNativeAdditionalInstances(
    props: CleverTapPluginProps,
    platform: 'android' | 'ios',
    logUnsupported = true
): NativeAdditionalInstance[] {
    return (props.additionalInstances ?? []).map((instance: CleverTapAdditionalInstance, index: number) => {
        const native: NativeAdditionalInstance = {
            accountId: instance.accountId,
            accountToken: instance.accountToken,
        };
        for (const key of STRING_KEYS) {
            const value = instance[key];
            if (value !== undefined && value.trim() !== '') {
                native[key] = value;
            }
        }
        for (const key of BOOLEAN_KEYS) {
            if (instance[key] !== undefined) {
                native[key] = instance[key] as boolean;
            }
        }
        if (instance.logLevel !== undefined) {
            native.logLevel = instance.logLevel;
        }
        if (instance.encryptionLevel !== undefined) {
            native.encryptionLevel = instance.encryptionLevel;
        }
        if (instance.customIdentifiers !== undefined) {
            const parsedKeys = parseCustomIdentifiers(instance.customIdentifiers);
            // Android matches keys in any case itself. iOS needs the exact spelling written here.
            const identityKeys = platform === 'ios'
                ? toIosIdentityKeys(parsedKeys, `additionalInstances[${index}].customIdentifiers`, logUnsupported)
                : parsedKeys;
            if (identityKeys.length > 0) {
                native.identityKeys = identityKeys;
            }
        }
        const block = (instance[platform] ?? {}) as { [key: string]: boolean | undefined };
        for (const key of PLATFORM_BOOLEAN_KEYS[platform]) {
            if (block[key] !== undefined) {
                native[key] = block[key] as boolean;
            }
        }
        return native;
    });
}

let platformDefaultsWarned = false;

/**
 * Warns once per prebuild when an extra account leaves out a key that the default account
 * turns on. The Android SDK copies the default account's value, the iOS SDK does not, so the
 * two platforms would behave differently with no other sign of it.
 */
export function warnIfPlatformDefaultsDiffer(props: CleverTapPluginProps): void {
    if (platformDefaultsWarned) {
        return;
    }
    platformDefaultsWarned = true;

    (props.additionalInstances ?? []).forEach((instance, index) => {
        const account = `additionalInstances[${index}] "${instance.accountId}"`;
        if (props.disableAppLaunchedEvent && instance.disableAppLaunchedEvent === undefined) {
            CleverTapLog.error(`${account} does not set disableAppLaunchedEvent. On Android it copies the default account's value, ` +
                'on iOS it uses the SDK default. Set it in the entry to get the same result on both platforms.');
        }
        if (props.encryptionInTransit && instance.encryptionInTransit === undefined) {
            // Setting it in the entry would not help on iOS, see the README note on encryptionInTransit.
            CleverTapLog.error(`${account} does not set encryptionInTransit. On Android it copies the default account's value, ` +
                'on iOS it stays off for additionalInstances accounts.');
        }
        if (instance.encryptionInTransit === true) {
            CleverTapLog.error(`${account} sets encryptionInTransit. It works on Android only for now, ` +
                'see the README note on encryptionInTransit for additionalInstances accounts.');
        }
    });
}

const LAUNCH_CONFIGS_MIN_RN_VERSION = [4, 4, 0];
let launchConfigsVersionChecked = false;

/**
 * Warns once per prebuild when extra accounts are configured but the installed
 * clevertap-react-native is older than 4.4.0. The build still succeeds; the native code then
 * creates only the default account.
 */
export function warnIfLaunchConfigsUnsupported(projectRoot: string, props: CleverTapPluginProps): void {
    if (launchConfigsVersionChecked || (props.additionalInstances ?? []).length === 0) {
        return;
    }
    launchConfigsVersionChecked = true;

    let version: string;
    try {
        const packageJsonPath = require.resolve('clevertap-react-native/package.json', { paths: [projectRoot] });
        version = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8')).version;
    } catch {
        CleverTapLog.log('Could not find clevertap-react-native, additionalInstances need version 4.4.0 or later');
        return;
    }

    const parts = version.split('.').map(part => parseInt(part, 10));
    for (let i = 0; i < LAUNCH_CONFIGS_MIN_RN_VERSION.length; i++) {
        const part = parts[i] || 0;
        if (part > LAUNCH_CONFIGS_MIN_RN_VERSION[i]) {
            return;
        }
        if (part < LAUNCH_CONFIGS_MIN_RN_VERSION[i]) {
            CleverTapLog.error(`additionalInstances need clevertap-react-native 4.4.0 or later, found ${version}. ` +
                'Only the default account will be created at launch.');
            return;
        }
    }
}
