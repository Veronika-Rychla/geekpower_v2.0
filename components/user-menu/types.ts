import type { OrganizationOption } from "@/lib/organizations";

export interface UserMenuProps {
  organization: OrganizationOption | null;
  organizations: OrganizationOption[] | null;
}
