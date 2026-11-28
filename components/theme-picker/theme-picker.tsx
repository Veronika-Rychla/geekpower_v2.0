"use client";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { restoreTheme } from "@/lib/theme";
import { ThemePickerPanel } from "./theme-picker-panel";

type ThemePickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** What the popover hangs from, when it has no `trigger` of its own (e.g. the user menu). */
  anchor?: React.RefObject<Element | null>;
  /** A button that toggles the picker. */
  trigger?: React.ReactElement;
};

/**
 * The same color picker as on the public website; the pick is shared with it
 * (see lib/theme/). Colors preview live, and anything not applied is
 * dropped when the picker closes.
 */
export function ThemePicker({
  open,
  onOpenChange,
  anchor,
  trigger,
}: ThemePickerProps) {
  const close = () => {
    restoreTheme();
    onOpenChange(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => (next ? onOpenChange(true) : close())}
    >
      {trigger && <PopoverTrigger render={trigger} />}
      <PopoverContent
        anchor={anchor}
        align="end"
        sideOffset={8}
        className="max-h-[calc(100vh-86px)] w-[min(340px,calc(100vw-32px))] gap-5 overflow-y-auto p-6"
      >
        <ThemePickerPanel
          onCancel={close}
          onApplied={() => onOpenChange(false)}
        />
      </PopoverContent>
    </Popover>
  );
}
