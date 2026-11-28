import { useDictionary } from "@/components/i18n-provider";
import { reorderSublessons } from "@/lib/actions";
import type { LessonMeta } from "@/lib/lessons";
import { SortableItem } from "./sortable-item";
import { SortableList } from "./sortable-list";
import { SublessonRow } from "./sublesson-row";

/** A lesson's sections, reorderable in edit mode. */
export function SectionList({
  lesson,
  editing,
}: {
  lesson: LessonMeta;
  editing: boolean;
}) {
  const t = useDictionary().lessons;

  return (
    <div className="px-4 pb-2">
      {lesson.sublessons.length > 0 ? (
        <SortableList
          items={lesson.sublessons}
          saveError={t.reorderFailedSections}
          save={reorderSublessons.bind(null, lesson.guid)}
          className="flex flex-col"
        >
          {(sublesson) => (
            <SortableItem
              key={sublesson.guid}
              id={sublesson.guid}
              handleLabel={t.dragSection}
              disabled={!editing}
            >
              <SublessonRow
                lesson={lesson}
                sublesson={sublesson}
                editing={editing}
              />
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
