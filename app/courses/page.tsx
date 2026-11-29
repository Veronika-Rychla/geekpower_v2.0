import { CourseList } from "@/components/courses/course-list";
import { CourseManager } from "@/components/courses/course-manager";
import { getCurrentUser } from "@/lib/guards";
import { getCourses } from "@/lib/lessons";
import { hasTeacherAccess } from "@/lib/utils";

export default async function CoursesPage() {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  const courses = await getCourses(user);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      {hasTeacherAccess(user.role) ? (
        <CourseManager courses={courses} />
      ) : (
        <CourseList courses={courses} />
      )}
    </div>
  );
}
