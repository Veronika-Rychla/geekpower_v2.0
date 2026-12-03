import { DeleteDialog } from "@/components/delete-dialog";
import { useDictionary } from "@/components/i18n-provider";
import { LessonDialog } from "@/components/lessons/manage/lesson-dialog";
import { ManageCard, SectionList } from "@/components/sections/manage-card";
import { LessonWordsDialog } from "@/components/words/lesson-words-dialog";
import {
  deleteLesson,
  deleteSublesson,
  reorderSublessons,
} from "@/lib/actions";
import { fill } from "@/lib/i18n";
import type { CourseRef, LessonMeta } from "@/lib/lessons";
import type { WordView } from "@/lib/types";

export function LessonCard({
  lesson,
  courses,
  editing,
  words,
}: {
  lesson: LessonMeta;
  courses: CourseRef[];
  editing: boolean;
  /** The lesson's words; undefined when they couldn't be loaded (no dictionary button). */
  words: WordView[] | undefined;
}) {
  const dictionary = useDictionary();
  const t = dictionary.lessons;
  const href = `/lessons/${lesson.slug}`;

  return (
    <ManageCard
      title={lesson.displayTitle}
      href={href}
      isDraft={lesson.isDraft}
      editing={editing}
      addSectionHref={`/lesson-editor/new?lesson=${lesson.guid}`}
      tools={
        words && (
          <LessonWordsDialog lessonTitle={lesson.displayTitle} words={words} />
        )
      }
      actions={
        <>
          <LessonDialog
            lesson={{
              guid: lesson.guid,
              title: lesson.title,
              slug: lesson.slug,
              isDraft: lesson.isDraft,
            }}
            courseGuid={lesson.course.guid}
            courses={courses}
          />
          <DeleteDialog
            item="lesson"
            title={lesson.title}
            description={t.deleteLessonDescription}
            confirmText={fill(dictionary.deleteDialog.confirmPhrase, {
              title: lesson.title,
            })}
            onDelete={deleteLesson.bind(null, lesson.guid)}
          />
        </>
      }
    >
      <SectionList
        sections={lesson.sublessons}
        editing={editing}
        reorder={reorderSublessons.bind(null, lesson.guid)}
        basePath={href}
        editorPath="/lesson-editor"
        remove={deleteSublesson}
        removeDescription={t.deleteSectionDescription}
      />
    </ManageCard>
  );
}
