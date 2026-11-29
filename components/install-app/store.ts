// Whether and how this browser can add the app to the home screen. Browser only.
// Imported by the header's user menu, so the listeners below are in place when
// the page loads: the browser offers its install prompt only once, early on.

import { isInstalled, mobilePlatform } from "./lib";

/** Chromium's `beforeinstallprompt` event, which TypeScript's DOM types lack. */
interface InstallPromptEvent extends Event {
  prompt(): Promise<unknown>;
}

/** "prompt" opens the browser's own dialog; the others need written steps. */
export type InstallMode = "prompt" | "ios" | "android";

let promptEvent: InstallPromptEvent | null = null;
let promptShown = false;
let justInstalled = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // The menu item replaces the browser's own install banner.
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    justInstalled = true;
    notify();
  });
}

export function subscribeToInstallMode(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Null when there's nothing to offer: already installed, or a desktop browser without a prompt. */
export function getInstallMode(): InstallMode | null {
  if (justInstalled || isInstalled()) return null;
  return promptEvent ? "prompt" : mobilePlatform();
}

export function showInstallPrompt() {
  // Each event can prompt only once.
  void promptEvent?.prompt();
  promptEvent = null;
  promptShown = true;
  notify();
}

/**
 * Chrome and other Chromium browsers on Android offer a prompt only while the
 * app isn't installed, so getting none there suggests it is. Only a guess: the
 * browser may not have offered it yet.
 */
export function isProbablyInstalled(): boolean {
  return (
    mobilePlatform() === "android" &&
    "onbeforeinstallprompt" in window &&
    !promptEvent &&
    !promptShown
  );
}
