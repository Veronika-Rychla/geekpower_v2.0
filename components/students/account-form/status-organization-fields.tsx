import type { ReactElement } from "react";
import type { UseFormRegister } from "react-hook-form";

import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDictionary } from "@/components/i18n-provider";
import type { OrganizationOption } from "@/lib/organizations";
import { optionClassName, selectClassName } from "./constants";
import type { AccountFields } from "./types";

/**
 * A disabled field explains itself on hover; without a hint it's shown as is.
 * Disabled fields submit no value (react-hook-form), so the caller keeps the old one.
 */
function Locked({ hint, children }: { hint?: string; children: ReactElement }) {
  if (!hint) return children;
  return (
    <Tooltip>
      <TooltipTrigger render={<div className="cursor-not-allowed" />}>
        {children}
      </TooltipTrigger>
      <TooltipContent className="max-w-64">{hint}</TooltipContent>
    </Tooltip>
  );
}

export function StatusOrganizationFields({
  id,
  register,
  organizations,
  lockedHint,
}: {
  /** Prefixes an input's name into its unique id. */
  id: (name: string) => string;
  register: UseFormRegister<AccountFields>;
  organizations?: OrganizationOption[];
  /** Disables status and organization, with this explanation in a tooltip. */
  lockedHint?: string;
}) {
  const dictionary = useDictionary();
  const t = dictionary.students;
  const locked = lockedHint !== undefined;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id("status")}>{t.status}</Label>
        <Locked hint={lockedHint}>
          <select
            id={id("status")}
            className={selectClassName}
            {...register("status", { required: !locked, disabled: locked })}
          >
            <option value="Active" className={optionClassName}>
              {t.statuses.Active}
            </option>
            <option value="Inactive" className={optionClassName}>
              {t.statuses.Inactive}
            </option>
          </select>
        </Locked>
      </div>

      {organizations && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={id("organization")}>
            {dictionary.admin.organization}
          </Label>
          <Locked hint={lockedHint}>
            <select
              id={id("organization")}
              className={selectClassName}
              {...register("organizationGuid", {
                required: !locked,
                disabled: locked,
              })}
            >
              {organizations.map((org) => (
                <option
                  key={org.guid}
                  value={org.guid}
                  className={optionClassName}
                >
                  {org.name}
                </option>
              ))}
            </select>
          </Locked>
        </div>
      )}
    </>
  );
}
