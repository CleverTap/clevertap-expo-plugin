import { FileManager } from './FileManager';
import {
  BUNDLE_SHORT_VERSION_TEMPLATE_REGEX,
  BUNDLE_VERSION_TEMPLATE_REGEX,
  GROUP_IDENTIFIER_TEMPLATE_REGEX
} from './IOSConstants';

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export default class NSUpdaterManager {
  private extensionPath = '';
  private plistFileName = '';
  private entitlementsFileName?: string;
  constructor(extensionPath: string, plistFileName: string, entitlementsFileName?: string) {
    this.extensionPath = extensionPath;
    this.plistFileName = plistFileName;
    this.entitlementsFileName = entitlementsFileName;
  }

  async updateNSEEntitlements(groupIdentifier: string): Promise<void> {
    const entitlementsFilePath = `${this.extensionPath}/${this.entitlementsFileName}`;
    let entitlementsFile = await FileManager.readFile(entitlementsFilePath);

    entitlementsFile = entitlementsFile.replace(GROUP_IDENTIFIER_TEMPLATE_REGEX, groupIdentifier);
    await FileManager.writeFile(entitlementsFilePath, entitlementsFile);
  }

  async updateNEBundleVersion(version: string): Promise<void> {
    const plistFilePath = `${this.extensionPath}/${this.plistFileName}`;
    let plistFile = await FileManager.readFile(plistFilePath);
    plistFile = plistFile.replace(BUNDLE_VERSION_TEMPLATE_REGEX, version);
    await FileManager.writeFile(plistFilePath, plistFile);
  }

  /**
   * Adds the extra accounts the NSE may receive pushes for, so it can record each push
   * impression on the account that sent it. Connection settings, identity keys and the two
   * settings that decide the CleverTap ID are written.
   */
  async updateAdditionalInstances(instances: { [key: string]: unknown }[]): Promise<void> {
    if (instances.length === 0) {
      return;
    }
    const keys = ['accountId', 'accountToken', 'accountRegion', 'proxyDomain', 'spikyProxyDomain', 'handshakeDomain'];
    const entries = instances.map(instance => {
      const lines = keys
        .filter(key => typeof instance[key] === 'string')
        .map(key => `\t\t\t<key>${key}</key>\n\t\t\t<string>${escapeXml(instance[key] as string)}</string>`);
      // Joined into one string, because the NSE reads each entry as [String: String].
      const identityKeys = instance.identityKeys;
      if (Array.isArray(identityKeys) && identityKeys.length > 0) {
        lines.push(`\t\t\t<key>identityKeys</key>\n\t\t\t<string>${escapeXml(identityKeys.join(','))}</string>`);
      }
      // Both decide the CleverTap ID. Without them the NSE builds the ID from the vendor ID,
      // which the app never used for this account.
      for (const key of ['useCustomCleverTapId', 'disableIDFV']) {
        if (instance[key] === true) {
          lines.push(`\t\t\t<key>${key}</key>\n\t\t\t<string>true</string>`);
        }
      }
      return `\t\t<dict>\n${lines.join('\n')}\n\t\t</dict>`;
    });
    await this.addToRootDict(`\t<key>CTExpoAdditionalInstances</key>\n\t<array>\n${entries.join('\n')}\n\t</array>\n`);
  }

  /**
   * Gives the default account the same identity keys in the NSE as in the app. Without this
   * the NSE uses Identity and Email, so a profile saved with only Phone is never a login there.
   */
  async updateIdentityKeys(identityKeys: string[]): Promise<void> {
    if (identityKeys.length === 0) {
      return;
    }
    const items = identityKeys.map(key => `\t\t<string>${escapeXml(key)}</string>`).join('\n');
    await this.addToRootDict(`\t<key>CleverTapIdentifiers</key>\n\t<array>\n${items}\n\t</array>\n`);
  }

  /**
   * Passes ios.disableIDFV to the NSE for the default account. The SDK reads it from the
   * Info.plist of the bundle it runs in, so without this the NSE still uses the vendor ID.
   */
  async updateDisableIDFV(): Promise<void> {
    await this.addToRootDict(`\t<key>CleverTapDisableIDFV</key>\n\t<true/>\n`);
  }

  private async addToRootDict(block: string): Promise<void> {
    const plistFilePath = `${this.extensionPath}/${this.plistFileName}`;
    const plistFile = await FileManager.readFile(plistFilePath);
    const rootDictEnd = plistFile.lastIndexOf('</dict>');
    if (rootDictEnd === -1) {
      throw new Error(`Could not find the root dict in ${plistFilePath}`);
    }
    await FileManager.writeFile(plistFilePath, plistFile.slice(0, rootDictEnd) + block + plistFile.slice(rootDictEnd));
  }

  async updateNEBundleShortVersion(version: string): Promise<void> {
    const plistFilePath = `${this.extensionPath}/${this.plistFileName}`;
    let plistFile = await FileManager.readFile(plistFilePath);
    plistFile = plistFile.replace(BUNDLE_SHORT_VERSION_TEMPLATE_REGEX, version);
    await FileManager.writeFile(plistFilePath, plistFile);
  }
}