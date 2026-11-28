import { Button } from "@/components/ui/button";
import type { DevLogin } from "./types";

/** One-click logins, offered in development. */
export function DevLogins({
  devLogins,
  onPick,
}: {
  devLogins: DevLogin[];
  onPick: (email: string, password: string) => void;
}) {
  return (
    <div className="mt-4 flex gap-2 border-t pt-4">
      {devLogins.map((login) => (
        <Button
          key={login.label}
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => onPick(login.email, login.password)}
        >
          {login.label}
        </Button>
      ))}
    </div>
  );
}
