import Link from "next/link";
import { signOut } from "next-auth/react";
import { BookOpen, LogOut, Palette, Settings, ShieldCheck } from "lucide-react";

import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { InstallAppItem } from "@/components/install-app";
import { themePickerEnabled } from "@/lib/theme";
import { LanguageSubmenu } from "@/components/language-switch";
import { removeThisDevice } from "@/components/notifications";
import { OrganizationSubmenu } from "@/components/organization-switch";
import { adminMenuItemClassName } from "@/components/admin/constants";
import type { UserMenuProps } from "./types";

/** Logs out, after stopping this device's notifications: the next user mustn't get them. */
async function logOut() {
  // A failure there mustn't keep anyone signed in.
  await removeThisDevice().catch(console.error);
  await signOut({ callbackUrl: "/" });
}

export function UserMenuItems({
  organization,
  organizations,
  onPickColors,
  onShowInstallSteps,
}: UserMenuProps & {
  onPickColors: () => void;
  onShowInstallSteps: () => void;
}) {
  const t = useDictionary().userMenu;
  return (
    <>
      {organization && (
        <>
          <DropdownMenuGroup>
            <DropdownMenuLabel className="truncate">
              {organization.name}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
          {organizations && (
            <OrganizationSubmenu
              current={organization}
              organizations={organizations}
            />
          )}
          {organizations && (
            <DropdownMenuItem
              className={adminMenuItemClassName}
              render={<Link href="/admin" />}
            >
              <ShieldCheck />
              {t.admin}
            </DropdownMenuItem>
          )}
          {organizations && (
            <DropdownMenuItem
              className={adminMenuItemClassName}
              render={<Link href="/docs" />}
            >
              <BookOpen />
              {t.docs}
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
        </>
      )}
      {themePickerEnabled && (
        <DropdownMenuItem onClick={onPickColors}>
          <Palette />
          {t.colors}
        </DropdownMenuItem>
      )}
      <LanguageSubmenu />
      <DropdownMenuItem render={<Link href="/settings" />}>
        <Settings />
        {t.settings}
      </DropdownMenuItem>
      <InstallAppItem onShowSteps={onShowInstallSteps} />
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={logOut}>
        <LogOut />
        {t.logOut}
      </DropdownMenuItem>
    </>
  );
}
