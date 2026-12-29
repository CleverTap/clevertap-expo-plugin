import { requireOptionalNativeModule } from 'expo';

const CleverTapExpo = requireOptionalNativeModule('CleverTapExpo');

/**
 * Saves the custom CleverTap ID of an `additionalInstances` account that has
 * `useCustomCleverTapId: true`. From the next app launch, the account is created natively at
 * launch with this ID. Pass `null` to remove the saved ID.
 */
export function setLaunchCleverTapId(accountId, cleverTapId) {
  if (typeof accountId !== 'string' || accountId.trim() === '') {
    throw new Error('setLaunchCleverTapId: accountId must be a non-empty string');
  }
  if (cleverTapId !== null && typeof cleverTapId !== 'string') {
    throw new Error('setLaunchCleverTapId: cleverTapId must be a string or null');
  }
  if (CleverTapExpo == null) {
    console.warn('[CleverTap] setLaunchCleverTapId is not available on this platform');
    return;
  }
  CleverTapExpo.setLaunchCleverTapId(accountId, cleverTapId);
}
