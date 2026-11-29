import { useState } from "react";

import type { SetPasswordFields } from "./types";

export type Revealed = Partial<Record<keyof SetPasswordFields, boolean>>;

/** Which of the two passwords are shown; they share one guard robot. */
export function useRevealed() {
  const [revealed, setRevealed] = useState<Revealed>({});
  const toggled = Object.values(revealed);

  return {
    revealed,
    /** Undefined until a field has been toggled, as `GuardedBox` expects. */
    anyRevealed: toggled.length ? toggled.includes(true) : undefined,
    toggle: (field: keyof SetPasswordFields) =>
      setRevealed((current) => ({ ...current, [field]: !current[field] })),
  };
}
