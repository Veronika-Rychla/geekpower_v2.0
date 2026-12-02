"use server";

import { z } from "zod";
import { sql } from "@/app/database";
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

/** Sends the signed-in user's notifications to this device, taking it over from anyone else. */
export async function savePushSubscription(input: unknown) {
  const user = await requireUser();
  const { endpoint, keys } = parseOrThrow(subscriptionSchema, input);

  await sql`
    INSERT INTO push_subscriptions (endpoint, user_guid, p256dh, auth)
    VALUES (${endpoint}, ${user.guid}, ${keys.p256dh}, ${keys.auth})
    ON CONFLICT (endpoint)
    DO UPDATE SET user_guid = EXCLUDED.user_guid, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth
  `;
}

/** Swaps this device's subscription made with old VAPID keys for a new one, in one write. */
export async function replacePushSubscription(
  oldEndpointInput: string,
  input: unknown,
) {
  const user = await requireUser();
  const oldEndpoint = parseOrThrow(endpointSchema, oldEndpointInput);
  const { endpoint, keys } = parseOrThrow(subscriptionSchema, input);

  await sql.transaction([
    sql`DELETE FROM push_subscriptions WHERE endpoint = ${oldEndpoint} AND user_guid = ${user.guid}`,
    sql`
      INSERT INTO push_subscriptions (endpoint, user_guid, p256dh, auth)
      VALUES (${endpoint}, ${user.guid}, ${keys.p256dh}, ${keys.auth})
      ON CONFLICT (endpoint)
      DO UPDATE SET user_guid = EXCLUDED.user_guid, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth
    `,
  ]);
}

export async function deletePushSubscription(endpointInput: string) {
  const user = await requireUser();
  const endpoint = parseOrThrow(endpointSchema, endpointInput);

  await sql`
    DELETE FROM push_subscriptions WHERE endpoint = ${endpoint} AND user_guid = ${user.guid}
  `;
}

/** Whether this device gets the signed-in user's notifications. */
export async function hasPushSubscription(
  endpointInput: string,
): Promise<boolean> {
  const user = await requireUser();
  const endpoint = parseOrThrow(endpointSchema, endpointInput);

  const rows = await sql`
    SELECT 1 FROM push_subscriptions WHERE endpoint = ${endpoint} AND user_guid = ${user.guid}
  `;
  return rows.length > 0;
}
