// Emails sent through Resend.

export {
  type SetPasswordEmailKind,
  setPasswordLink,
  sendSetPasswordEmail,
} from "./set-password";
export {
  type BookingEmailStatus,
  bookingConfirmationDraft,
} from "./booking-text";
export { sendBookingStatusEmail } from "./booking-status";
