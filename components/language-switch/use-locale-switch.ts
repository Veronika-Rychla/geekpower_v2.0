import { useTransition } from "react";

import { useLocale } from "@/components/i18n-provider";
import { saveLocale } from "@/lib/actions";
import { hasLocale, localeCookie } from "@/lib/i18n";
import { writeSharedCookie } from "@/lib/shared-cookie";

export function useLocaleSwitch() {
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  function change(next: unknown) {
    if (!hasLocale(next) || next === locale) return;
    writeSharedCookie(localeCookie, next);
    startTransition(() => saveLocale(next));
  }

  return { locale, change, isPending };
}
