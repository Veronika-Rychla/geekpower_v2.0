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
import { ReportBugItems, ReportedBugsItem } from "./bug-report-items";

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
  onReportBug,
}: UserMenuProps & {
  onPickColors: () => void;
  onShowInstallSteps: () => void;
  /** Null for the Admin, who doesn't report bugs but reads them. */
  onReportBug: (() => void) | null;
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
          {!onReportBug && <ReportedBugsItem />}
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
      {onReportBug && <ReportBugItems onReportBug={onReportBug} />}
      <InstallAppItem onShowSteps={onShowInstallSteps} />
      <DropdownMenuSeparator />
      <DropdownMenuItem variant="destructive" onClick={logOut}>
        <LogOut />
        {t.logOut}
      </DropdownMenuItem>
    </>
  );
}
