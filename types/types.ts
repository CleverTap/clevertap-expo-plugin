import { Android } from "./androidTypes";
import { iOS } from "./iOSTypes";
/**
 * CleverTapPluginProps refer to the properties set by the user in their app config file (e.g: app.json)
 */
export type CleverTapPluginProps = {
  /**
   * (required) The CleverTapAccountId is available as Project ID on the CleverTap dashboard.
   */
  accountId: string;
  /**
   * (required) The CleverTapToken is available as Project Token on the CleverTap dashboard.
   */
  accountToken: string;
  /**
   * (optional) Use region code e.g: "in1", us1 etc
   */
  accountRegion?: string;
  /**
   * (optional) Use to set custom proxy domain e.g: "analytics.sdktesting.xyz".
   */
  proxyDomain?: string;
  /**
   * (optional) Use to set spiky proxy domain for handling push impression events. e.g: "spiky-analytics.sdktesting.xyz".
   */
  spikyProxyDomain?: string;
  /**
   * (optional) Use to configure CleverTap logs. 
   */
  logLevel?: number;
  /**
   * (optional) Use to disable `App Launched` event.
   */
  disableAppLaunchedEvent?: boolean;
  /**
   * (optional) Use to setup custom handshake domain.
   */
  handshakeDomain?: string;
  /**
   * (optional) Use to set the encryption level for locally stored data.
   * `0` None, `1` Medium encrypts PII data (Name, Email, Identity, Phone),
   * `2` High encrypts all data including non-PII.
   */
  encryptionLevel?: CleverTapEncryptionLevel;
  /**
   * (optional) Use to enable encryption in transit for all event data sent over the network. Set to true to enable.
   */
  encryptionInTransit?: boolean;
  /**
   * (optional) Use to provide identifiers for setting custom cleverTapID, as an array e.g.
   * ["Email", "Phone"] or a comma-separated string e.g. "Email,Phone".
   */
  customIdentifiers?: string | string[];
  /**
   * (optional) Extra CleverTap accounts created at app launch, next to the default account above.
   * Each one is created natively before any screen is shown, so it receives the push tap that
   * cold-started the app and its launch-time content. In JS, use `CleverTap.getInstance(accountId)`
   * for these accounts, never `createInstance`. Requires clevertap-react-native 4.4.0 or later.
   */
  additionalInstances?: CleverTapAdditionalInstance[];

  ios?: iOS;
  android: Android;
};

/**
 * One extra CleverTap account created at app launch. Keys mirror the root plugin keys.
 */
export type CleverTapAdditionalInstance = {
  /**
   * (required) Project ID of the extra account.
   */
  accountId: string;
  /**
   * (required) Project Token of the extra account.
   */
  accountToken: string;
  /**
   * (optional) Region code e.g: "in1", "us1". On iOS it cannot be combined with `proxyDomain`,
   * region wins and the proxy settings are ignored.
   */
  accountRegion?: string;
  /**
   * (optional) Custom proxy domain.
   */
  proxyDomain?: string;
  /**
   * (optional) Spiky proxy domain for push impression events. On iOS it needs `proxyDomain` too.
   */
  spikyProxyDomain?: string;
  /**
   * (optional) Custom handshake domain.
   */
  handshakeDomain?: string;
  /**
   * (optional) Native log level of this account only. Same numbers as the root `logLevel`.
   */
  logLevel?: number;
  /**
   * (optional) Disables the `App Launched` event for this account.
   */
  disableAppLaunchedEvent?: boolean;
  /**
   * (optional) `0` None, `1` Medium, `2` High. Applied only when the account is first created.
   */
  encryptionLevel?: CleverTapEncryptionLevel;
  /**
   * (optional) Encrypts this account's network traffic.
   */
  encryptionInTransit?: boolean;
  /**
   * (optional) Identity keys for this account, as an array e.g. ["Email", "Phone"] or a
   * comma-separated string e.g. "Email,Phone".
   */
  customIdentifiers?: string | string[];
  /**
   * (optional) Analytics only, no in-apps or other engagement rendering.
   */
  analyticsOnly?: boolean;
  /**
   * (optional) Allows local reads of profile and event properties.
   */
  enablePersonalization?: boolean;
  /**
   * (optional) The account uses a custom CleverTap ID. The ID is handed over at runtime with
   * `setLaunchCleverTapId(accountId, id)` from `@clevertap/clevertap-expo-plugin`. Until an ID
   * is saved, the account is not created at launch and the app creates it from JS with
   * `createInstance({ useCustomCleverTapId: true, cleverTapId })`.
   */
  useCustomCleverTapId?: boolean;
  android?: {
    /**
     * (optional) Use the Google Ad ID for this account.
     */
    useGoogleAdId?: boolean;
    /**
     * (optional) Enables background sync for this account.
     */
    backgroundSync?: boolean;
  };
  ios?: {
    /**
     * (optional) Disables CleverTap ID generation from IDFV for this account.
     */
    disableIDFV?: boolean;
    /**
     * (optional) Enables `NSDataWritingFileProtectionComplete` for this account's files.
     */
    enableFileProtection?: boolean;
  };
};

/**
* Defines the level of encryption applied to data stored by CleverTap.
* None: No encryption is applied. Data is stored in plain text.
* Medium: Encrypts personally identifiable information (PII), including Name, Email, Identity, and Phone.
* High: Encrypts all stored data, including both PII and non-PII data.
*/
enum CleverTapEncryptionLevel {
  None = 0,
  Medium = 1,
  High = 2,
}
