import type { EmailText } from "@/lib/types";

/** A paragraph of plain text, or a link (shown as `label: url` in the text version). */
export type Block = string | { url: string; label?: string };

export interface Attachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

/**
 * What an email says, built by one of `kinds/` in the recipient's language. Its parts go out
 * in this order: message, what the app adds itself (`automatic`), signature.
 */
export interface EmailContent extends Omit<
  EmailText,
  "includeAutomaticPart" | "signature"
> {
  to: string;
  signature?: string;
  automatic?: Block[];
  attachments?: Attachment[];
  /** Where a reply goes, when not back to the sender (say, the visitor who wrote in). */
  replyTo?: string;
  /** The person behind it, for an email sent `from: "teacher"`. */
  author?: { name: string; email: string };
}

/** Who sends an email: info@, veronika@, or the teacher who wrote it (else info@). */
export type SenderRole = "accounts" | "website" | "teacher";

/** One kind of email: its sender, what to do when sending fails, and how it's built. */
export interface EmailKind<Input> {
  from: SenderRole;
  /** A reply goes to veronika@ instead of the sender. */
  replyToWebsite?: boolean;
  /** "throw" for an email sent while someone waits (an error shows), "log" for one from `after()`. */
  onError: "throw" | "log";
  /** Null sends nothing (say, the inbox isn't configured). */
  build: (input: Input) => EmailContent | null | Promise<EmailContent | null>;
}
