---
title: Installable app (PWA)
summary: The manifest, icons, theme-color, the push-only service worker and the "Install app" menu item.
related: [notifications, design-system, auth]
code:
  [
    app/manifest.ts,
    public/icons/,
    public/sw.js,
    components/install-app/,
    app/layout.tsx,
    lib/theme/save.ts,
  ]
---

# Installable app (PWA)

## Manifest and icons

`app/manifest.ts` and `public/icons/` let phones add the app to the home screen. The icons are the mascot from `app/icon.svg` on the default background; the maskable one keeps it inside the central 80%.

Both are excluded from `proxy.ts`, so they load signed out.

## Status bar color

The status bar follows the picked theme through the `theme-color` meta tag (`generateViewport` in `app/layout.tsx`, `lib/theme/save.ts`). See [design-system](design-system.md).

## Service worker

`public/sw.js` (also excluded from `proxy.ts`) only handles push notifications. It has no fetch handler, so nothing is cached or works offline.

## "Install app"

The user menu's "Install app" item (`components/install-app/`):

- opens the browser's install prompt where there is one
- else shows the steps for iOS or Android
- is hidden in the installed app and on computers without a prompt

A browser tab can't reliably tell that the app is installed, so on Android Chromium without a prompt the steps start with a note that it likely is.
