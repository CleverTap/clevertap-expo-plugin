import { requireOptionalNativeModule } from 'expo';

const CleverTapExpo = requireOptionalNativeModule('CleverTapExpo');

/**
 * Saves the custom CleverTap ID of an `additionalInstances` account that has
 * `useCustomCleverTapId: true`, and creates the account natively from its app.json entry if it
 * does not exist yet in this run. From the next app launch it is created at launch with this ID.
 * Pass `null` to remove the saved ID.
 *
 * Resolves `true` when the account exists, so `CleverTap.getInstance(accountId)` can be used.
 */
export function setLaunchCleverTapId(accountId, cleverTapId) {
  // Rejections, not throws, so a caller's .catch() sees bad arguments too.
  if (typeof accountId !== 'string' || accountId.trim() === '') {
    return Promise.reject(new Error('setLaunchCleverTapId: accountId must be a non-empty string'));
  }
  if (cleverTapId !== null && typeof cleverTapId !== 'string') {
    return Promise.reject(new Error('setLaunchCleverTapId: cleverTapId must be a string or null'));
  }
  if (CleverTapExpo == null) {
    console.warn('[CleverTap] setLaunchCleverTapId is not available on this platform');
    return Promise.resolve(false);
  }
  return CleverTapExpo.setLaunchCleverTapId(accountId, cleverTapId);
}
