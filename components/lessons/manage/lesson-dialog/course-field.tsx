import type { UseFormRegisterReturn } from "react-hook-form";

import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import {
  optionClassName,
  selectClassName,
} from "@/components/students/account-form";
import type { CourseRef } from "@/lib/lessons";

/** Moves the lesson to another course. */
export function CourseField({
  id,
  courses,
  field,
}: {
  id: string;
  courses: CourseRef[];
  field: UseFormRegisterReturn;
}) {
  const t = useDictionary().lessons;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{t.course}</Label>
      <select id={id} className={selectClassName} {...field}>
        {courses.map((course) => (
          <option
            key={course.guid}
            value={course.guid}
            className={optionClassName}
          >
            {course.title}
          </option>
        ))}
      </select>
    </div>
  );
}
