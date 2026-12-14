import { FileManager } from './FileManager';
import {
  BUNDLE_SHORT_VERSION_TEMPLATE_REGEX,
  BUNDLE_VERSION_TEMPLATE_REGEX,
  GROUP_IDENTIFIER_TEMPLATE_REGEX
} from './IOSConstants';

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
   * impression on the account that sent it. Only the connection settings are written.
   */
  async updateAdditionalInstances(instances: { [key: string]: unknown }[]): Promise<void> {
    if (instances.length === 0) {
      return;
    }
    const keys = ['accountId', 'accountToken', 'accountRegion', 'proxyDomain', 'spikyProxyDomain'];
    const escape = (value: string) =>
      value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const entries = instances.map(instance => {
      const lines = keys
        .filter(key => typeof instance[key] === 'string')
        .map(key => `\t\t\t<key>${key}</key>\n\t\t\t<string>${escape(instance[key] as string)}</string>`);
      return `\t\t<dict>\n${lines.join('\n')}\n\t\t</dict>`;
    });
    const block = `\t<key>CTExpoAdditionalInstances</key>\n\t<array>\n${entries.join('\n')}\n\t</array>\n`;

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