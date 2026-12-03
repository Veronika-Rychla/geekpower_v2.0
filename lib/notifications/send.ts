import "server-only";

import webpush from "web-push";
import { eq } from "drizzle-orm";
import { db } from "@/app/database";
import { pushSubscriptions } from "@/lib/db/schema";
import type { Recipient } from "./recipients";

/** What public/sw.js shows. `url` is the page a tap opens. */
export interface PushMessage {
  title: string;
  body: string;
  url: string;
}

/** Tells the push service who's sending, so it can get in touch. Must be https. */
const SUBJECT = "https://geekpower.cz";

/** The VAPID key pair that signs what we send, or null if it isn't set up. */
export function getVapidKeys() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  return publicKey && privateKey ? { publicKey, privateKey } : null;
}

/**
 * Sends to one device, forgetting it if the push service says it's gone or was subscribed
 * with older VAPID keys (401/403 after a rotation; it renews itself at /settings).
 */
export async function sendPush(
  { endpoint, p256dh, auth }: Recipient,
  message: PushMessage,
  keys: NonNullable<ReturnType<typeof getVapidKeys>>,
) {
  try {
    await webpush.sendNotification(
      { endpoint, keys: { p256dh, auth } },
      JSON.stringify(message),
      {
        vapidDetails: { subject: SUBJECT, ...keys },
        // Wakes a dozing phone instead of waiting for it.
        urgency: "high",
        timeout: 10_000,
      },
    );
  } catch (error) {
    const status = error instanceof webpush.WebPushError && error.statusCode;
    if (status && [401, 403, 404, 410].includes(status)) {
      await db
        .delete(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, endpoint));
      return;
    }
    console.error("[notifications] push failed", error);
  }
}
