// The service worker: shows push notifications (lib/notifications/) and opens the app
// when one is tapped. It has no fetch handler, so nothing is cached or works offline.

// A new version takes over at once instead of waiting for every window to close.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("push", (event) => {
  const message = event.data?.json();
  if (!message) return;

  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      icon: "/icons/icon-192.png",
      data: { url: message.url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data.url, self.location.origin).href;

  // An open window is reused only if it's on that page already, so nothing
  // half-written in another one gets navigated away.
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((windows) => {
      const open = windows.find((window) => window.url === url);
      return open ? open.focus() : self.clients.openWindow(url);
    }),
  );
});
