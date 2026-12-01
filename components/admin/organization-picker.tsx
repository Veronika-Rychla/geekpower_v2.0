import { Label } from "@/components/ui/label";
import {
  optionClassName,
  selectClassName,
} from "@/components/students/account-form";
import { useDictionary } from "@/components/i18n-provider";
import type { OrganizationOption } from "@/lib/organizations";

/** A labeled select of orgs, e.g. where to move someone. */
export function OrganizationPicker({
  id,
  organizations,
  value,
  onChange,
}: {
  id: string;
  organizations: OrganizationOption[];
  value: string;
  onChange: (guid: string) => void;
}) {
  const t = useDictionary().admin;
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.organization}</Label>
      <select
        id={id}
        className={selectClassName}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {organizations.map((org) => (
          <option key={org.guid} value={org.guid} className={optionClassName}>
            {org.name}
          </option>
        ))}
      </select>
    </div>
  );
}
