import { useDictionary } from "@/components/i18n-provider";
import { SortableItem, SortableList } from "@/components/sortable";
import type { ReorderResult } from "@/lib/actions/ordering";
import type { SectionMeta } from "@/lib/types";
import { SectionRow, type SectionRowActions } from "./section-row";

interface SectionListProps extends SectionRowActions {
  sections: SectionMeta[];
  editing: boolean;
  /** Server action saving these sections' new order. */
  reorder: (guids: string[]) => Promise<ReorderResult>;
}

/** The sections of a lesson or an Extra, reorderable in edit mode. */
export function SectionList({
  sections,
  editing,
  reorder,
  ...row
}: SectionListProps) {
  const t = useDictionary().lessons;

  return (
    <div className="px-4 pb-2">
      {sections.length > 0 ? (
        <SortableList
          items={sections}
          saveError={t.reorderFailedSections}
          save={reorder}
          className="flex flex-col"
        >
          {(section) => (
            <SortableItem
              key={section.guid}
              id={section.guid}
              handleLabel={t.dragSection}
              disabled={!editing}
              // Above the card's stretched link, drag handle included
              className="relative z-10"
            >
              <SectionRow section={section} editing={editing} {...row} />
            </SortableItem>
          )}
        </SortableList>
      ) : (
        <p className="px-2 py-1 text-sm text-muted-foreground">
          {t.noSections}
        </p>
      )}
    </div>
  );
}
