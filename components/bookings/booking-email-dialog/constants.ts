import { Check, X } from "lucide-react";

/** How each action's buttons look. `label` is the trigger's key in `bookings` messages. */
export const DECISIONS = {
  confirmed: {
    label: "confirm",
    Icon: Check,
    triggerVariant: "default",
    sendVariant: "default",
  },
  declined: {
    label: "decline",
    Icon: X,
    triggerVariant: "outline",
    sendVariant: "destructive",
  },
  cancelled: {
    label: "cancel",
    Icon: X,
    triggerVariant: "outline",
    sendVariant: "destructive",
  },
} as const;
