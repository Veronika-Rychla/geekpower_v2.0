import "server-only";

/*
 * Teachers nobody can move out of the main org or deactivate, not even the Admin:
 * Veronika Rychlá runs GeekPower, and the website's bookings and contact messages
 * reach the main org's teachers. Listed by guid, so renaming her keeps the protection.
 */
const PROTECTED_TEACHER_GUIDS: readonly string[] = [
  "cd1b7f57-16f3-4412-b5c3-6304b1c33e61", // Veronika Rychlá
];

export function isProtectedTeacher(guid: string): boolean {
  return PROTECTED_TEACHER_GUIDS.includes(guid);
}
