import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/guards";
import { hasAdminAccess, hasTeacherAccess, isGuid } from "@/lib/utils";
import { getOrganizationOptions } from "@/lib/organizations";
import { CourseProgressSection } from "@/components/students/course-progress-section";
import { PracticeStatsSection } from "@/components/students/practice-stats-section";
import { StudentHeader } from "@/components/students/student-header";
import { getStudentDetail } from "@/lib/lessons";
import { getDictionary, getLocale } from "@/lib/dictionary";
import { getPracticeStats } from "@/lib/practice";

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
  const [dictionary, locale, organizations, practice] = await Promise.all([
    getDictionary(),
    getLocale(),
    // Only the Admin moves students between orgs
    hasAdminAccess(user.role) ? getOrganizationOptions() : null,
    // A failed read hides only the practice numbers
    getPracticeStats(student.guid, user.organizationGuid).catch(() => null),
  ]);
  const t = dictionary.students;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <StudentHeader
        student={student}
        organizationGuid={user.organizationGuid}
        organizations={organizations}
        t={t}
      />

      <PracticeStatsSection
        stats={practice}
        t={dictionary.practice}
        locale={locale}
      />

      {courses.map((course) => (
        <CourseProgressSection
          key={course.guid}
          course={course}
          studentGuid={student.guid}
          t={t}
          locale={locale}
        />
      ))}
    </div>
  );
}
