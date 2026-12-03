"use server";

import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { db } from "@/app/database";
import { pushSubscriptions } from "@/lib/db/schema";
import { requireUser } from "@/lib/guards";
import { parseOrThrow } from "@/lib/actions/input";

// Only the browsers' own push services (Google, Mozilla, Apple, Microsoft), so a
// made-up subscription can't make the server send requests anywhere else.
const PUSH_HOSTS =
  /(^|\.)(googleapis\.com|jmt17\.google\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

const endpointSchema = z
  .url({ protocol: /^https$/, hostname: PUSH_HOSTS })
  .max(2000);

const subscriptionSchema = z.object({
  endpoint: endpointSchema,
  keys: z.object({
    p256dh: z.string().min(1).max(200),
    auth: z.string().min(1).max(100),
  }),
});

/** Saves this device for `userGuid`, taking it over from whoever had it. */
function upsertSubscription(
  userGuid: string,
  { endpoint, keys }: z.infer<typeof subscriptionSchema>,
) {
  const device = { userGuid, p256dh: keys.p256dh, auth: keys.auth };
  return db
    .insert(pushSubscriptions)
    .values({ endpoint, ...device })
    .onConflictDoUpdate({ target: pushSubscriptions.endpoint, set: device });
}

/** This user's subscription for `endpoint`. */
const ownSubscription = (endpoint: string, userGuid: string) =>
  and(
    eq(pushSubscriptions.endpoint, endpoint),
    eq(pushSubscriptions.userGuid, userGuid),
  );

/** Sends the signed-in user's notifications to this device, taking it over from anyone else. */
export async function savePushSubscription(input: unknown) {
  const user = await requireUser();
  const subscription = parseOrThrow(subscriptionSchema, input);

  await upsertSubscription(user.guid, subscription);
}

/** Swaps this device's subscription made with old VAPID keys for a new one, in one write. */
export async function replacePushSubscription(
  oldEndpointInput: string,
  input: unknown,
) {
  const user = await requireUser();
  const oldEndpoint = parseOrThrow(endpointSchema, oldEndpointInput);
  const subscription = parseOrThrow(subscriptionSchema, input);

  await db.batch([
    db.delete(pushSubscriptions).where(ownSubscription(oldEndpoint, user.guid)),
    upsertSubscription(user.guid, subscription),
  ]);
}

export async function deletePushSubscription(endpointInput: string) {
  const user = await requireUser();
  const endpoint = parseOrThrow(endpointSchema, endpointInput);

  await db
    .delete(pushSubscriptions)
    .where(ownSubscription(endpoint, user.guid));
}

/** Whether this device gets the signed-in user's notifications. */
export async function hasPushSubscription(
  endpointInput: string,
): Promise<boolean> {
  const user = await requireUser();
  const endpoint = parseOrThrow(endpointSchema, endpointInput);

  const rows = await db
    .select({ endpoint: pushSubscriptions.endpoint })
    .from(pushSubscriptions)
    .where(ownSubscription(endpoint, user.guid));
  return rows.length > 0;
}
