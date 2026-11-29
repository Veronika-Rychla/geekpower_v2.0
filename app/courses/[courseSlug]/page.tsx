import { notFound } from "next/navigation";

import { CourseHeader } from "@/components/courses/course-header";
import { LessonManager } from "@/components/lessons/manage/lesson-manager";
import { StudentLessonList } from "@/components/lessons/student-lesson-list";
import { getCurrentUser } from "@/lib/guards";
import { getCourse, getCourses } from "@/lib/lessons";
import { hasTeacherAccess } from "@/lib/utils";

export default async function CoursePage({
  params,
}: PageProps<"/courses/[courseSlug]">) {
  const { courseSlug } = await params;

  const user = await getCurrentUser();
  if (!user) {
    return null;
  }

  const course = await getCourse(user, courseSlug);
  if (!course) {
    notFound();
  }
  // Cached per request, so this reads nothing again
  const courses = await getCourses(user);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      {hasTeacherAccess(user.role) ? (
        <LessonManager
          course={course}
          courses={courses.map(({ guid, slug, title }) => ({
            guid,
            slug,
            title,
          }))}
        />
      ) : (
        <>
          <CourseHeader course={course} />
          <StudentLessonList lessons={course.lessons} />
        </>
      )}
    </div>
  );
}
