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
import { InstallAppDialog } from "@/components/install-app";
import { LanguageButton } from "@/components/language-switch";
import { KeepPushCurrent } from "@/components/notifications";
import { ThemePicker, ThemePickerButton } from "@/components/theme-picker";
import { ReportBugDialog } from "@/components/bug-reports/report-bug-dialog";
import { themePickerEnabled } from "@/lib/theme";
import { hasAdminAccess } from "@/lib/utils";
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
  const [installOpen, setInstallOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  // What an item opens (the color picker, a dialog) waits until the menu has
  // finished closing, so the menu handing focus back to its trigger doesn't
  // close it again.
  const afterClose = useRef<(() => void) | null>(null);

  if (!session?.user) {
    return (
      <div className="flex items-center gap-1">
        <LanguageButton />
        {themePickerEnabled && <ThemePickerButton />}
      </div>
    );
  }

  return (
    <>
      <KeepPushCurrent />
      <DropdownMenu
        onOpenChangeComplete={(open) => {
          if (!open) {
            afterClose.current?.();
            afterClose.current = null;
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
            onPickColors={() => {
              afterClose.current = () => setThemeOpen(true);
            }}
            onShowInstallSteps={() => {
              afterClose.current = () => setInstallOpen(true);
            }}
            onReportBug={
              hasAdminAccess(session.user.role)
                ? null
                : () => {
                    afterClose.current = () => setReportOpen(true);
                  }
            }
          />
        </DropdownMenuContent>
      </DropdownMenu>

      {themePickerEnabled && (
        <ThemePicker
          open={themeOpen}
          onOpenChange={setThemeOpen}
          anchor={trigger}
        />
      )}
      <InstallAppDialog open={installOpen} onOpenChange={setInstallOpen} />
      <ReportBugDialog open={reportOpen} onOpenChange={setReportOpen} />
    </>
  );
}
