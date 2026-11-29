import { signOut } from "next-auth/react";
import { LogOut, Palette } from "lucide-react";

import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { InstallAppItem } from "@/components/install-app";
import { LanguageSubmenu } from "@/components/language-switch";
import { OrganizationSubmenu } from "@/components/organization-switch";
import type { UserMenuProps } from "./types";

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
          <DropdownMenuSeparator />
        </>
      )}
      <DropdownMenuItem onClick={onPickColors}>
        <Palette />
        {t.colors}
      </DropdownMenuItem>
      <LanguageSubmenu />
      <InstallAppItem onShowSteps={onShowInstallSteps} />
      <DropdownMenuSeparator />
      <DropdownMenuItem
        variant="destructive"
        onClick={() => signOut({ callbackUrl: "/" })}
      >
        <LogOut />
        {t.logOut}
      </DropdownMenuItem>
    </>
  );
}
