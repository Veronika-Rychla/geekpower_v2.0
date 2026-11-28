// public.contact_messages
export interface ContactFormMessage {
  guid: string;
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  name: string;
  email: string;
  message: string;
  created_at: Date; // timestamptz
  resolved: boolean; // default false
}

export interface ContactMessage {
  guid: string;
  name: string;
  email: string;
  message: string;
  createdAt: string; // timestamptz
  resolved: boolean;
}
