import { redirect } from "next/navigation";

/** Lessons are listed by course now; this keeps old links to the list working. */
export default function LessonsPage() {
  redirect("/courses");
}
