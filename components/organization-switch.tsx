"use client";

import { useTransition } from "react";
import { Building2 } from "lucide-react";

import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { setActiveOrganization } from "@/lib/actions";
import type { OrganizationOption } from "@/lib/organizations";
import { adminMenuItemClassName } from "@/components/admin/constants";

/**
 * The Admin's "Organization" submenu in the user menu: every page then shows, and
 * edits, the picked org's data, the same way its teachers see it.
 */
export function OrganizationSubmenu({
  current,
  organizations,
}: {
  current: OrganizationOption;
  organizations: OrganizationOption[];
}) {
  const t = useDictionary().admin;
  const [isPending, startTransition] = useTransition();

  function change(next: unknown) {
    if (typeof next !== "string" || next === current.guid) return;
    startTransition(async () => {
      await setActiveOrganization(next);
    });
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className={adminMenuItemClassName}>
        <Building2 />
        <span className="flex-1">{t.organization}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-56">
        <DropdownMenuRadioGroup value={current.guid} onValueChange={change}>
          {organizations.map((org) => (
            <DropdownMenuRadioItem
              key={org.guid}
              value={org.guid}
              disabled={isPending}
              closeOnClick
            >
              <span className="truncate">{org.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}
