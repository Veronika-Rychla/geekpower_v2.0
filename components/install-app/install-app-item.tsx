"use client";

import { useSyncExternalStore } from "react";
import { Smartphone } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import {
  getInstallMode,
  showInstallPrompt,
  subscribeToInstallMode,
} from "./store";

/** The user menu's "Install app" item. `onShowSteps` is for browsers without a prompt. */
export function InstallAppItem({ onShowSteps }: { onShowSteps: () => void }) {
  const t = useDictionary().install;
  const mode = useSyncExternalStore(
    subscribeToInstallMode,
    getInstallMode,
    () => null,
  );

  if (!mode) return null;

  return (
    <DropdownMenuItem
      onClick={mode === "prompt" ? showInstallPrompt : onShowSteps}
    >
      <Smartphone />
      {t.menuItem}
    </DropdownMenuItem>
  );
}
