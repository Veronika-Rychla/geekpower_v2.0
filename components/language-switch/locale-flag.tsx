import type { Locale } from "@/lib/i18n";

/** A small flag, the same artwork as the website's language switch. */
export function LocaleFlag({ locale }: { locale: Locale }) {
  return (
    <span
      aria-hidden
      className="flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] outline outline-border"
    >
      {locale === "cs" ? (
        <svg viewBox="0 0 6 4" className="size-full">
          <rect width="6" height="2" fill="#fff" />
          <rect y="2" width="6" height="2" fill="#d7141a" />
          <polygon points="0,0 3,2 0,4" fill="#11457e" />
        </svg>
      ) : (
        <svg
          viewBox="0 0 60 30"
          preserveAspectRatio="none"
          className="size-full"
        >
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth={6} />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#c8102e" strokeWidth={2} />
          <path d="M30,0 V30 M0,15 H60" stroke="#fff" strokeWidth={10} />
          <path d="M30,0 V30 M0,15 H60" stroke="#c8102e" strokeWidth={6} />
        </svg>
      )}
    </span>
  );
}
