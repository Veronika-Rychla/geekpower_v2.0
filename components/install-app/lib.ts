export type MobilePlatform = "ios" | "android";

/** Running from the home screen icon. iOS also reports it as `navigator.standalone`. */
export function isInstalled(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

/** The phone or tablet system, or null on a computer. */
export function mobilePlatform(): MobilePlatform | null {
  const agent = navigator.userAgent;
  if (/Android/.test(agent)) return "android";
  // iPadOS calls itself a Mac, but Macs have no touch screen.
  const iPad = /Macintosh/.test(agent) && navigator.maxTouchPoints > 1;
  return iPad || /iPhone|iPad|iPod/.test(agent) ? "ios" : null;
}
