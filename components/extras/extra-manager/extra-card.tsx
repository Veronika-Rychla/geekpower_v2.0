import { DeleteDialog } from "@/components/delete-dialog";
import { ExtraDialog } from "@/components/extras/extra-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { ManageCard, SectionList } from "@/components/sections/manage-card";
import {
  deleteExtra,
  deleteExtraSection,
  reorderExtraSections,
} from "@/lib/actions";
import type { ExtraMeta } from "@/lib/extras";
import { fill } from "@/lib/i18n";

export function ExtraCard({
  extra,
  editing,
}: {
  extra: ExtraMeta;
  editing: boolean;
}) {
  const dictionary = useDictionary();
  const t = dictionary.extras;
  const href = `/extra/${extra.slug}`;

  return (
    <ManageCard
      title={extra.title}
      href={href}
      isDraft={extra.isDraft}
      editing={editing}
      addSectionHref={`/extra-editor/new?extra=${extra.guid}`}
      actions={
        <>
          <ExtraDialog
            extra={{
              guid: extra.guid,
              title: extra.title,
              slug: extra.slug,
              isDraft: extra.isDraft,
            }}
          />
          <DeleteDialog
            item="extra"
            title={extra.title}
            description={t.deleteDescription}
            confirmText={fill(dictionary.deleteDialog.confirmPhrase, {
              title: extra.title,
            })}
            onDelete={deleteExtra.bind(null, extra.guid)}
          />
        </>
      }
    >
      <SectionList
        sections={extra.sections}
        editing={editing}
        reorder={reorderExtraSections.bind(null, extra.guid)}
        basePath={href}
        editorPath="/extra-editor"
        remove={deleteExtraSection}
      />
    </ManageCard>
  );
}
