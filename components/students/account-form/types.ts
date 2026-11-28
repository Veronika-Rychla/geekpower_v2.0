import type { OrganizationOption } from "@/lib/organizations";

export interface AccountFields {
  firstName: string;
  lastName: string;
  email: string;
  status: "Active" | "Inactive";
  organizationGuid: string;
}

export interface AccountFormProps {
  /** Keeps input ids unique when several forms can be on one page. */
  idPrefix: string;
  title: string;
  submitLabel: string;
  submittingLabel: string;
  defaultValues: Partial<AccountFields>;
  /** Shows an organization picker (teachers, managed by the Admin). */
  organizations?: OrganizationOption[];
  /** Returns an error to show, or null on success. */
  onSubmit: (data: AccountFields) => Promise<string | null>;
}
