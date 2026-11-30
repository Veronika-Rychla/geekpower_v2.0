import "server-only";

import type { Locale } from "@/lib/i18n";

const trim = (url: string) => url.replace(/\/+$/, "");

const APP_URL = trim(process.env.APP_URL ?? "http://localhost:3000");

const WEBSITE_URL = trim(process.env.WEBSITE_URL ?? "https://geekpower.cz");

/** A page of this app, e.g. for an email to a teacher. */
export function appLink(path: string): string {
  return `${APP_URL}${path}`;
}

export function setPasswordLink(token: string): string {
  return appLink(`/set-password?token=${encodeURIComponent(token)}`);
}

/** The website's booking page, where a visitor picks another time. */
export function bookingPageLink(locale: Locale): string {
  return `${WEBSITE_URL}/${locale}/book`;
}
