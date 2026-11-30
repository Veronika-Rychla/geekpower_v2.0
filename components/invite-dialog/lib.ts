import type { Invitee } from "./types";

/** The invitee of a just-created account, from what its form sent. */
export function toInvitee(
  guid: string,
  account: { firstName: string; lastName: string; email: string },
): Invitee {
  return {
    guid,
    name: `${account.firstName.trim()} ${account.lastName.trim()}`,
    // The server stores addresses this way
    email: account.email.trim().toLowerCase(),
  };
}
