"use client";

import { ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { LocaleFlag } from "./locale-flag";
import { LocaleOptions } from "./locale-options";
import { useLocaleSwitch } from "./use-locale-switch";

/** A standalone language button, for when there's no user menu (signed out). */
export function LanguageButton() {
  const t = useDictionary().language;
  const { locale, change, isPending } = useLocaleSwitch();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground"
            aria-label={t.label}
          />
        }
      >
        <LocaleFlag locale={locale} />
        <span>{t.codes[locale]}</span>
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-40">
        <LocaleOptions locale={locale} disabled={isPending} onChange={change} />
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
