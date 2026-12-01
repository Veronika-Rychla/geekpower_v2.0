import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/guards";
import { hasTeacherAccess } from "@/lib/utils";
import { CreateStudentDialog } from "@/components/students/create-student-dialog";
import { StudentCard } from "@/components/students/student-card";
import { getStudents } from "@/lib/lessons";
import { getDictionary } from "@/lib/dictionary";

export default async function StudentsPage() {
  const user = await getCurrentUser();
  if (!user || !hasTeacherAccess(user.role)) {
    notFound();
  }

  const [students, dictionary] = await Promise.all([
    getStudents(user.organizationGuid),
    getDictionary(),
  ]);
  const t = dictionary.students;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t.title}</h1>
        <CreateStudentDialog />
      </div>
      <div className="flex flex-col gap-4">
        {students.map((student) => (
          <StudentCard key={student.guid} student={student} t={t} />
        ))}
        {students.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.empty}</p>
        )}
      </div>
    </div>
  );
}
