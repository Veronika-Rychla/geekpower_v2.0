import type { UseFormRegister } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import type { OrganizationOption } from "@/lib/organizations";
import { optionClassName, selectClassName } from "./constants";
import type { AccountFields } from "./types";

export function StatusOrganizationFields({
  id,
  register,
  organizations,
}: {
  /** Prefixes an input's name into its unique id. */
  id: (name: string) => string;
  register: UseFormRegister<AccountFields>;
  organizations?: OrganizationOption[];
}) {
  const dictionary = useDictionary();
  const t = dictionary.students;

  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id("status")}>{t.status}</Label>
        <select
          id={id("status")}
          className={selectClassName}
          {...register("status", { required: true })}
        >
          <option value="Active" className={optionClassName}>
            {t.statuses.Active}
          </option>
          <option value="Inactive" className={optionClassName}>
            {t.statuses.Inactive}
          </option>
        </select>
      </div>

      {organizations && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={id("organization")}>
            {dictionary.admin.organization}
          </Label>
          <select
            id={id("organization")}
            className={selectClassName}
            {...register("organizationGuid", { required: true })}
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
        </div>
      )}
    </>
  );
}
