"use client";

import { useState } from "react";

import { CourseDialog } from "@/components/courses/course-dialog";
import { EditToggle } from "@/components/edit-toggle";
import { useDictionary } from "@/components/i18n-provider";
import { SortableItem, SortableList } from "@/components/sortable";
import { reorderCourses } from "@/lib/actions";
import type { CourseMeta } from "@/lib/lessons";
import { CourseManageCard } from "./course-manage-card";

/**
 * The teacher's view of /courses: every course of the org. As on a course page,
 * the management controls show only in edit mode.
 */
export function CourseManager({ courses }: { courses: CourseMeta[] }) {
  const [editing, setEditing] = useState(false);
  const t = useDictionary().courses;

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <div className="flex items-center gap-2">
          {editing && <CourseDialog />}
          <EditToggle
            editing={editing}
            onToggle={() => setEditing((value) => !value)}
          />
        </div>
      </div>

      {courses.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.none}</p>
      ) : (
        <SortableList
          items={courses}
          saveError={t.reorderFailed}
          save={reorderCourses}
          className="flex flex-col gap-4"
        >
          {(course) => (
            <SortableItem
              key={course.guid}
              id={course.guid}
              handleLabel={t.dragCourse}
              disabled={!editing}
              className="gap-2"
            >
              <CourseManageCard course={course} editing={editing} />
            </SortableItem>
          )}
        </SortableList>
      )}
    </>
  );
}
