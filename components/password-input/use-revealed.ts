import { useState } from "react";

export type Revealed<Field extends string> = Partial<Record<Field, boolean>>;

/** Which of a form's passwords are shown; they share one guard robot. */
export function useRevealed<Field extends string>() {
  const [revealed, setRevealed] = useState<Revealed<Field>>({});
  const toggled = Object.values(revealed);

  return {
    revealed,
    /** Undefined until a field has been toggled, as `GuardedBox` expects. */
    anyRevealed: toggled.length ? toggled.includes(true) : undefined,
    toggle: (field: Field) =>
      setRevealed((current) => ({ ...current, [field]: !current[field] })),
  };
}
