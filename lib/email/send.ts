import "server-only";

import type { EmailText } from "@/lib/types";
import { type EmailInput, type EmailName, emails } from "./catalog";
import { render } from "./render";
import { senderOf } from "./senders";
import { transmit } from "./transport";
import type { EmailContent, EmailKind } from "./types";

/** The teacher's rewrite of an editable email; unticking the box drops the app's own part. */
function withText(content: EmailContent, text: EmailText): EmailContent {
  const { includeAutomaticPart, ...written } = text;
  return includeAutomaticPart === false
    ? { ...content, ...written, automatic: [], attachments: [] }
    : { ...content, ...written };
}

/**
 * Builds and sends an email of the catalog, with `text` in place of the standard wording
 * when someone rewrote it. A failure is logged, and thrown too for an `onError: "throw"`
 * kind, so its dialog can show it.
 */
export async function sendEmail<Name extends EmailName>(
  name: Name,
  input: EmailInput<Name>,
  { text }: { text?: EmailText } = {},
): Promise<void> {
  // TypeScript can't tie `input` to the entry picked by `name`; the signature does
  const kind = emails[name] as unknown as EmailKind<EmailInput<Name>>;
  let to = "";
  try {
    const built = await kind.build(input);
    if (!built) return;
    const content = text ? withText(built, text) : built;
    to = content.to;
    await transmit({
      ...senderOf(kind, content),
      to,
      subject: content.subject,
      ...render(content),
      attachments: content.attachments?.length
        ? content.attachments
        : undefined,
    });
  } catch (error) {
    console.error(`[email] ${name} to ${to || "?"} failed:`, error);
    if (kind.onError === "throw") throw error;
  }
}
