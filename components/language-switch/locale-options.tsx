import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { locales, type Locale } from "@/lib/i18n";
import { LocaleFlag } from "./locale-flag";

export function LocaleOptions({
  locale,
  disabled,
  onChange,
}: {
  locale: Locale;
  disabled: boolean;
  onChange: (next: unknown) => void;
}) {
  const t = useDictionary().language;

  return (
    <DropdownMenuRadioGroup value={locale} onValueChange={onChange}>
      {locales.map((option) => (
        <DropdownMenuRadioItem
          key={option}
          value={option}
          disabled={disabled}
          closeOnClick
        >
          <LocaleFlag locale={option} />
          {t.names[option]}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  );
}
