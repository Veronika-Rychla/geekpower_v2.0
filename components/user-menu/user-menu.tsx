"use client";

import { useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { ChevronDown, CircleUser } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { LanguageButton } from "@/components/language-switch";
import { ThemePicker, ThemePickerButton } from "@/components/theme-picker";
import type { UserMenuProps } from "./types";
import { UserMenuItems } from "./user-menu-items";

/**
 * The signed-in user's name, opening a menu with their settings and log out.
 * `organization` is the org being shown; `organizations` (Admin only) adds the switcher.
 */
export function UserMenu({ organization, organizations }: UserMenuProps) {
  const { data: session } = useSession();
  const t = useDictionary().userMenu;
  const trigger = useRef<HTMLButtonElement>(null);
  const [themeOpen, setThemeOpen] = useState(false);
  // "Colors" opens the picker once the menu has finished closing, so the
  // menu handing focus back to its trigger doesn't close the picker again.
  const themeRequested = useRef(false);

  if (!session?.user) {
    return (
      <div className="flex items-center gap-1">
        <LanguageButton />
        <ThemePickerButton />
      </div>
    );
  }

  return (
    <>
      <DropdownMenu
        onOpenChangeComplete={(open) => {
          if (!open && themeRequested.current) {
            themeRequested.current = false;
            setThemeOpen(true);
          }
        }}
      >
        <DropdownMenuTrigger
          render={
            <Button
              ref={trigger}
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              aria-label={t.label}
            />
          }
        >
          <CircleUser />
          <span className="hidden max-w-40 truncate sm:inline">
            {session.user.name}
          </span>
          <ChevronDown className="hidden sm:block" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-56">
          <UserMenuItems
            organization={organization}
            organizations={organizations}
            onPickColors={() => (themeRequested.current = true)}
          />
        </DropdownMenuContent>
      </DropdownMenu>

      <ThemePicker
        open={themeOpen}
        onOpenChange={setThemeOpen}
        anchor={trigger}
      />
    </>
  );
}
