// Emails a teacher or the Admin reads, and can rewrite, before sending.

export const EMAIL_SUBJECT_MAX_LENGTH = 200;

export const EMAIL_MESSAGE_MAX_LENGTH = 5000;

export const EMAIL_SIGNATURE_MAX_LENGTH = 500;

/** The plain-text parts of such an email. */
export interface EmailText {
  subject: string;
  message: string;
  signature: string;
  /**
   * False leaves out what the app adds itself: an invite's set-password link, a booking
   * confirmation's call link, calendar link and .ics file, or the other booking emails'
   * link to the booking page.
   */
  includeAutomaticPart?: boolean;
}

/**
 * The standard invite of a new teacher or student, with what the app adds between the
 * message and the signature. The link is only issued when the email is sent, so the
 * draft shows what it will look like.
 */
export interface InviteEmailDraft {
  text: EmailText;
  linkPreview: string;
  expires: string;
  /** The address it goes out from. */
  from: string;
  /** True when a teacher's own address can't send it, so it goes from info@ instead. */
  fromFallback: boolean;
}
