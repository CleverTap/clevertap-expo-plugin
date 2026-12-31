/**
 * Saves the custom CleverTap ID of an `additionalInstances` account that has
 * `useCustomCleverTapId: true`, and creates the account natively from its app.json entry if it
 * does not exist yet in this run. From the next app launch it is created at launch with this ID.
 * Pass `null` to remove the saved ID.
 *
 * Resolves `true` when the account exists, so `CleverTap.getInstance(accountId)` can be used.
 */
export declare function setLaunchCleverTapId(accountId: string, cleverTapId: string | null): Promise<boolean>;
