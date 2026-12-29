/**
 * Saves the custom CleverTap ID of an `additionalInstances` account that has
 * `useCustomCleverTapId: true`. From the next app launch, the account is created natively at
 * launch with this ID. Pass `null` to remove the saved ID.
 */
export declare function setLaunchCleverTapId(accountId: string, cleverTapId: string | null): void;
