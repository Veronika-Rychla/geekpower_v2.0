import "server-only";

import { notFound } from "next/navigation";

import { getDictionary } from "@/lib/dictionary";
import { getDoc, getDocs } from "./load";
import { getCurrentUser } from "@/lib/guards";
import { hasAdminAccess } from "@/lib/utils";

/** Everything a docs page shows. Admin only: anyone else, or an unknown slug, gets "Not found". */
export async function loadDocPage(slug: string) {
  const user = await getCurrentUser();
  if (!user || !hasAdminAccess(user.role)) {
    notFound();
  }

  const [doc, docs, dictionary] = await Promise.all([
    getDoc(slug),
    getDocs(),
    getDictionary(),
  ]);
  if (!doc) {
    notFound();
  }
  return { doc, docs, t: dictionary.docs };
}
