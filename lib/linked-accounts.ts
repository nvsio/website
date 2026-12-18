export function canRemoveLinkedAccount(
  linkedAccounts: ReadonlyArray<unknown> | null | undefined,
): boolean {
  const numAccounts = linkedAccounts?.length || 0;
  return numAccounts > 1;
}
