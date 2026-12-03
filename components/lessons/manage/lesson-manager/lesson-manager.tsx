"use client";

import { useState } from "react";

import { CourseHeader } from "@/components/courses/course-header";
import { EditToggle } from "@/components/edit-toggle";
import { useDictionary } from "@/components/i18n-provider";
import { LessonDialog } from "@/components/lessons/manage/lesson-dialog";
import { SortableItem, SortableList } from "@/components/sortable";
import { reorderLessons } from "@/lib/actions";
import type { CourseMeta, CourseRef } from "@/lib/lessons";
import type { WordView } from "@/lib/types";
import { LessonCard } from "./lesson-card";

/**
 * The teacher's view of a course page: its lessons and their sections. The
 * management controls (add, edit, delete, drag-and-drop reordering) stay hidden
 * until the Edit button in the header turns edit mode on.
 */
export function LessonManager({
  course,
  courses,
  wordsByLesson,
}: {
  course: CourseMeta;
  /** The org's courses, to move a lesson between. */
  courses: CourseRef[];
  /** Each lesson's words by its guid; null when they couldn't be loaded. */
  wordsByLesson: Record<string, WordView[]> | null;
}) {
  const [editing, setEditing] = useState(false);
  const t = useDictionary().lessons;

  return (
    <>
      <CourseHeader
        course={course}
        actions={
          <>
            {editing && (
              <LessonDialog courseGuid={course.guid} courses={courses} />
            )}
            <EditToggle
              editing={editing}
              onToggle={() => setEditing((value) => !value)}
            />
          </>
        }
      />

      {course.lessons.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.none}</p>
      ) : (
        <SortableList
          items={course.lessons}
          saveError={t.reorderFailedLessons}
          save={reorderLessons.bind(null, course.guid)}
          className="flex flex-col gap-4"
        >
          {(lesson) => (
            <SortableItem
              key={lesson.guid}
              id={lesson.guid}
              handleLabel={t.dragLesson}
              disabled={!editing}
              className="gap-2"
            >
              <LessonCard
                lesson={lesson}
                courses={courses}
                editing={editing}
                words={wordsByLesson?.[lesson.guid]}
              />
            </SortableItem>
          )}
        </SortableList>
      )}
    </>
  );
}
