import { useDictionary } from "@/components/i18n-provider";
import { SortableItem, SortableList } from "@/components/sortable";
import { reorderSublessons } from "@/lib/actions";
import type { LessonMeta } from "@/lib/lessons";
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
              // Above the lesson card's stretched link, drag handle included
              className="relative z-10"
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
