/** What to do with one saved value when the device and the account may differ. */
export type SyncAction = 'push' | 'pull' | 'none';

/**
 * The most recent change wins. Times are ISO strings (they compare correctly as text).
 * - only on this device → push; only in the account → pull; same time → nothing.
 */
export function planSync(localAt: string | null, remoteAt: string | null): SyncAction {
  if (localAt === null && remoteAt === null) return 'none';
  if (remoteAt === null) return 'push';
  if (localAt === null) return 'pull';
  if (remoteAt > localAt) return 'pull';
  if (localAt > remoteAt) return 'push';
  return 'none';
}
