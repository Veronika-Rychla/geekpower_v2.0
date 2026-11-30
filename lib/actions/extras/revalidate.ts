import { revalidatePath } from "next/cache";

/** The Extra list and every Extra's pages. */
export function revalidateExtras() {
  revalidatePath("/extra", "layout");
}
