import "server-only";

import type { Locale } from "@/lib/i18n";

const WEBSITE_URL = (process.env.WEBSITE_URL ?? "https://geekpower.cz").replace(
  /\/+$/,
  "",
);

/** The website's booking page, where a visitor picks another time. */
export function bookingPageLink(locale: Locale): string {
  return `${WEBSITE_URL}/${locale}/book`;
}
