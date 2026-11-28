"use client";

import { ChevronDown, History } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SavedStamp, SublessonVersionSummary } from "@/lib/lessons";
import { useDictionary } from "@/components/i18n-provider";
import { VersionItem } from "./version-item";

interface VersionHistoryMenuProps {
  current: SavedStamp;
  versions: SublessonVersionSummary[];
  /** The version loaded into the editor, or null for the current one. */
  loadedGuid: string | null;
  disabled?: boolean;
  onSelectCurrent: () => void;
  onSelectVersion: (version: SublessonVersionSummary) => void;
}

/** Lists a section's saved versions; picking one loads it into the editor (nothing is saved until Save). */
export function VersionHistoryMenu({
  current,
  versions,
  loadedGuid,
  disabled,
  onSelectCurrent,
  onSelectVersion,
}: VersionHistoryMenuProps) {
  const t = useDictionary().editor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
          />
        }
      >
        <History />
        {t.history}
        <ChevronDown />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.savedVersions}</DropdownMenuLabel>
          <VersionItem
            stamp={current}
            label={t.current}
            selected={loadedGuid === null}
            onClick={onSelectCurrent}
          />
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {versions.length === 0 ? (
            <p className="px-2 py-1.5 text-sm text-muted-foreground">
              {t.noVersions}
            </p>
          ) : (
            versions.map((version) => (
              <VersionItem
                key={version.guid}
                stamp={version}
                selected={loadedGuid === version.guid}
                onClick={() => onSelectVersion(version)}
              />
            ))
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
