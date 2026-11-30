import { useState } from "react";
import type { UseFormReset, UseFormSetValue } from "react-hook-form";

import { useDictionary } from "@/components/i18n-provider";
import type { SublessonVersionSummary } from "@/lib/lessons";
import type { SublessonEditorProps, SublessonFields } from "./types";

interface VersionLoaderOptions {
  /** Reads a version's content; missing for a new section, which has none. */
  load: NonNullable<SublessonEditorProps["history"]>["load"] | undefined;
  isDirty: boolean;
  reset: UseFormReset<SublessonFields>;
  setValue: UseFormSetValue<SublessonFields>;
  setFormError: (error: string | null) => void;
}

/** Loads an earlier version (or the saved section again) into the form. */
export function useVersionLoader({
  load,
  isDirty,
  reset,
  setValue,
  setFormError,
}: VersionLoaderOptions) {
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.editor;
  /** The earlier version loaded into the form, or null while editing the current one. */
  const [loadedVersion, setLoadedVersion] =
    useState<SublessonVersionSummary | null>(null);
  const [isLoadingVersion, setIsLoadingVersion] = useState(false);

  async function loadVersion(version: SublessonVersionSummary) {
    if (!load || (isDirty && !window.confirm(t.replaceWithVersion))) {
      return;
    }
    setFormError(null);
    setIsLoadingVersion(true);
    const content = await load(version.guid);
    setIsLoadingVersion(false);
    if (!content) {
      setFormError(t.versionGone);
      return;
    }
    // Start from the saved section so other unsaved edits (name in URL, draft) don't linger
    reset();
    setValue("title", content.title, { shouldDirty: true });
    setValue("body", content.body, { shouldDirty: true });
    setLoadedVersion(version);
  }

  function loadCurrent() {
    if (isDirty && !window.confirm(common.discardChanges)) {
      return;
    }
    setFormError(null);
    reset();
    setLoadedVersion(null);
  }

  return { loadedVersion, isLoadingVersion, loadVersion, loadCurrent };
}
