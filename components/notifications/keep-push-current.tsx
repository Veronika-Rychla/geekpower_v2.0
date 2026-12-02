"use client";

import { useEffect } from "react";
import { renewIfRotated } from "./renew";

/** Renews this device's notifications after a VAPID key rotation, on any page. Shows nothing. */
export function KeepPushCurrent() {
  useEffect(() => {
    renewIfRotated().catch(console.error);
  }, []);
  return null;
}
