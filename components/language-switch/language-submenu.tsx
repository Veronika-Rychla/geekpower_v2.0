"use client";

import { Languages } from "lucide-react";

import {
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { LocaleOptions } from "./locale-options";
import { useLocaleSwitch } from "./use-locale-switch";

/** "Language" submenu for the user menu. */
export function LanguageSubmenu() {
  const t = useDictionary();
  const { locale, change, isPending } = useLocaleSwitch();

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <Languages />
        <span className="flex-1">{t.userMenu.language}</span>
        <span className="text-xs text-muted-foreground">
          {t.language.codes[locale]}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-40">
        <LocaleOptions locale={locale} disabled={isPending} onChange={change} />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
