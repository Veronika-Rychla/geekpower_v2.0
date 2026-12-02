// Which VAPID key a browser's push subscription was made with. Browser only.

/** A base64url VAPID key as bytes. */
function keyBytes(base64url: string) {
  const base64 = (base64url + "=".repeat((4 - (base64url.length % 4)) % 4))
    .replace(/-/g, "+")
    .replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

/** Whether a subscription was made with this key; false after the VAPID keys were rotated. */
export function madeWith(subscription: PushSubscription, publicKey: string) {
  const used = subscription.options.applicationServerKey;
  if (!used) return true; // The browser doesn't say, so assume it's current.
  const want = keyBytes(publicKey);
  const have = new Uint8Array(used);
  return have.length === want.length && have.every((b, i) => b === want[i]);
}
