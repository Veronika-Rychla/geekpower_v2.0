import { ClampedText } from "@/components/clamped-text";

/** The visitor's message; `clamp` cuts it to four lines, with the full text in a tooltip. */
export function BookingMessage({
  message,
  clamp,
}: {
  message: string;
  clamp: boolean;
}) {
  if (clamp) {
    return (
      <ClampedText
        text={message}
        render={
          <p className="line-clamp-4 text-sm whitespace-pre-wrap break-words text-muted-foreground" />
        }
      />
    );
  }
  return (
    <p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">
      {message}
    </p>
  );
}
