import type { Locale } from "@/lib/i18n";

export type Role = "Admin" | "Teacher" | "User";

// public.organizations: a group of teachers sharing students and content.
// Every user and every lesson, blog post, announcement and contact message belongs to one.
// UNIQUE INDEX on is_main WHERE is_main: at most one main org (GeekPower), which owns
// the public website's blog, the contact-form messages and the lesson bookings.
export interface Organization {
  guid: string; // default gen_random_uuid()
  name: string; // 1–200 chars
  is_main: boolean; // default false
  meeting_url: string | null; // https link, max 500 chars (db/2026-12-meeting-link.sql)
  created_at: Date; // timestamptz
}

// public.users
export interface User {
  guid: string;
  first_name: string;
  last_name: string;
  email: string;
  role: Role;
  status: "Active" | "Inactive";
  password_hash: string | null;
  locale: Locale | null; // CHECK (locale IN ('cs', 'en')); null until the user picks a language
  organization_guid: string; // FK organizations ON DELETE RESTRICT
}

// public.password_reset_tokens
export interface PasswordResetToken {
  token: string;
  user_guid: string;
  expires_at: Date; // timestamptz
  created_at: Date; // timestamptz
}
