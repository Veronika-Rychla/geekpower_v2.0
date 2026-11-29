import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/guards";
import { hasAdminAccess, hasTeacherAccess, isGuid } from "@/lib/utils";
import { getOrganizationOptions } from "@/lib/organizations";
import { LessonProgressCard } from "@/components/students/lesson-progress-card";
import { StudentHeader } from "@/components/students/student-header";
import { getStudentDetail } from "@/lib/lessons";
import { getDictionary, getLocale } from "@/lib/dictionary";

export default async function StudentDetailPage({
  params,
}: PageProps<"/students/[studentGuid]">) {
  const { studentGuid } = await params;

  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role) || !isGuid(studentGuid)) {
    notFound();
  }

  const detail = await getStudentDetail(user.organizationGuid, studentGuid);
  if (!detail) {
    notFound();
  }

  const { student, courses } = detail;
  const [dictionary, locale, organizations] = await Promise.all([
    getDictionary(),
    getLocale(),
    // Only the Admin moves students between orgs
    hasAdminAccess(user.role) ? getOrganizationOptions() : null,
  ]);
  const t = dictionary.students;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-16">
      <StudentHeader
        student={student}
        organizationGuid={user.organizationGuid}
        organizations={organizations}
        t={t}
      />

      {courses.map((course) => (
        <section key={course.guid} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">{course.title}</h2>
          {course.lessons.map((lesson) => (
            <LessonProgressCard
              key={lesson.guid}
              lesson={lesson}
              studentGuid={student.guid}
              t={t}
              locale={locale}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
