import { ExtraList } from "@/components/extras/extra-list";
import { ExtraManager } from "@/components/extras/extra-manager";
import { getCurrentUser } from "@/lib/guards";
import { getExtras } from "@/lib/extras";
import { hasTeacherAccess } from "@/lib/utils";

export default async function ExtraPage() {
  const user = await getCurrentUser();
  if (!user) {
    return null;
  }
  const extras = await getExtras(user);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-6 py-8">
      {hasTeacherAccess(user.role) ? (
        <ExtraManager extras={extras} />
      ) : (
        <ExtraList extras={extras} />
      )}
    </div>
  );
}
