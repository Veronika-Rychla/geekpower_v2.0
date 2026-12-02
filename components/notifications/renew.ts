// Keeps this device's push subscription signed with the current VAPID key. Browser only.

import { replacePushSubscription } from "@/lib/actions";
import { madeWith } from "./push-key";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export async function currentSubscription() {
  if (!("serviceWorker" in navigator)) return null;
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager?.getSubscription()) ?? null;
}

/**
 * After the VAPID keys are rotated, a subscription made with the old key gets nothing.
 * Swaps it for one with the current key, for whoever is signed in; permission is already
 * given, so nothing is asked.
 */
async function renew(old: PushSubscription, key: string) {
  const registration = await navigator.serviceWorker.ready;
  await old.unsubscribe();
  const fresh = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: key,
  });
  await replacePushSubscription(old.endpoint, fresh.toJSON());
  return fresh;
}

// One renewal at a time: the header and /settings both ask on the same page load.
let pending: Promise<PushSubscription | null> | null = null;

/** This device's subscription, renewed first if it was made with an old key. */
export function renewIfRotated() {
  pending ??= (async () => {
    const subscription = await currentSubscription();
    if (!subscription || !publicKey || madeWith(subscription, publicKey)) {
      return subscription;
    }
    if (Notification.permission !== "granted") return subscription;
    return renew(subscription, publicKey);
  })().finally(() => {
    pending = null;
  });
  return pending;
}
