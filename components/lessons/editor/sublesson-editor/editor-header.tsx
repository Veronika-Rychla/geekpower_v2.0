import Link from "next/link";
import type { UseFormRegisterReturn } from "react-hook-form";

import { Button, buttonVariants } from "@/components/ui/button";
import { useDictionary } from "@/components/i18n-provider";
import { VersionHistoryMenu } from "@/components/lessons/editor/version-history-menu";
import type { SublessonEditorProps } from "./types";
import type { useVersionLoader } from "./use-version-loader";

type EditorHeaderProps = Pick<
  SublessonEditorProps,
  "parentTitle" | "cancelHref" | "history"
> & {
  isNew: boolean;
  versions: ReturnType<typeof useVersionLoader>;
  draftField: UseFormRegisterReturn;
  isDirty: boolean;
  isSubmitting: boolean;
};

export function EditorHeader(props: EditorHeaderProps) {
  const { parentTitle, history, versions } = props;
  const { cancelHref, isDirty, isSubmitting } = props;
  const { loadedVersion, isLoadingVersion, loadVersion, loadCurrent } =
    versions;
  const dictionary = useDictionary();
  const { common } = dictionary;
  const t = dictionary.editor;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-xs text-muted-foreground">{parentTitle}</p>
        <h1 className="text-xl font-semibold">
          {props.isNew ? t.newSection : t.editSection}
        </h1>
      </div>
      <div className="flex items-center gap-3">
        {history && (
          <VersionHistoryMenu
            current={history.current}
            versions={history.versions}
            loadedGuid={loadedVersion?.guid ?? null}
            disabled={isLoadingVersion || isSubmitting}
            onSelectCurrent={loadCurrent}
            onSelectVersion={(version) => void loadVersion(version)}
          />
        )}
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            {...props.draftField}
          />
          {common.draft}
        </label>
        <Link
          href={cancelHref}
          className={buttonVariants({ variant: "outline", size: "sm" })}
          onClick={(event) => {
            if (isDirty && !window.confirm(common.discardChanges)) {
              event.preventDefault();
            }
          }}
        >
          {common.cancel}
        </Link>
        <Button type="submit" size="sm" disabled={isSubmitting}>
          {isSubmitting ? common.saving : common.save}
        </Button>
      </div>
    </div>
  );
}
