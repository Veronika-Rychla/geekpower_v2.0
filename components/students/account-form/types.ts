import type { OrganizationOption } from "@/lib/organizations";

export interface AccountFields {
  firstName: string;
  lastName: string;
  email: string;
  /** Missing when the field is locked. */
  status: "Active" | "Inactive";
  /** Missing when the field is locked. */
  organizationGuid: string;
  /** Only with `inviteCheckbox`. */
  sendInvite: boolean;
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
  /** Shows a "Send an invite email" checkbox, ticked by default (creating a student). */
  inviteCheckbox?: boolean;
  /**
   * Disables status and organization, explained in a tooltip (a protected teacher).
   * Their values are then missing from the submitted data.
   */
  lockedHint?: string;
  /** Returns an error to show, or null on success. */
  onSubmit: (data: AccountFields) => Promise<string | null>;
}
