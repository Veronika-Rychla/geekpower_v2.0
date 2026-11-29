// This browser's side of push notifications. Browser only.

import { isInstalled, mobilePlatform } from "@/components/install-app";
import {
  deletePushSubscription,
  hasPushSubscription,
  savePushSubscription,
} from "@/lib/actions";

const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export type DeviceState =
  "on" | "off" | "blocked" | "unsupported" | "iosInstall" | "unavailable";

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return (await registration?.pushManager?.getSubscription()) ?? null;
}

export async function readDeviceState(): Promise<DeviceState> {
  // iPhones and iPads offer push only to the app added to the home screen.
  if (mobilePlatform() === "ios" && !isInstalled()) return "iosInstall";
  const supported =
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window;
  if (!supported) return "unsupported";
  if (!publicKey) return "unavailable";
  if (Notification.permission === "denied") return "blocked";

  const subscription = await currentSubscription();
  return subscription && (await hasPushSubscription(subscription.endpoint))
    ? "on"
    : "off";
}

/** Asks for permission, so it must follow a tap, and subscribes this device. */
export async function turnOnDevice(): Promise<DeviceState> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return permission === "denied" ? "blocked" : "off";
  }
  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: publicKey,
  });
  await savePushSubscription(subscription.toJSON());
  return "on";
}

/** Stops this device's notifications: when switched off, and on logging out. */
export async function removeThisDevice() {
  if (!("serviceWorker" in navigator)) return;
  const subscription = await currentSubscription();
  if (!subscription) return;
  await subscription.unsubscribe();
  await deletePushSubscription(subscription.endpoint);
}
