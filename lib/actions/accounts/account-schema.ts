import { z } from "zod";
import type { ErrorMessages } from "@/lib/actions/input";

export type AccountInput = {
  firstName: string;
  lastName: string;
  email: string;
  status: "Active" | "Inactive";
};

export function userSchema(e: ErrorMessages) {
  return z.object({
    firstName: z.string().trim().min(1, e.firstNameRequired).max(100),
    lastName: z.string().trim().min(1, e.lastNameRequired).max(100),
    email: z.email(e.emailInvalid).trim().toLowerCase().max(254),
    status: z.enum(["Active", "Inactive"]),
  });
}
