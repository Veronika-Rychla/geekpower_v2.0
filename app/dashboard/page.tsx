import { notFound } from "next/navigation";

import { canManageBookings, getCurrentUser } from "@/lib/guards";
import { getPendingBookings } from "@/lib/bookings";
import { hasAdminAccess, hasTeacherAccess } from "@/lib/utils";
import { getAnnouncements } from "@/lib/announcements";
import { getBlogPosts } from "@/lib/blog";
import { getContactMessages } from "@/lib/contact";
import { getOrganizationsWithoutTeacher } from "@/lib/organizations";
import { getOpenBugReports } from "@/lib/bug-reports";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { TeacherDashboard } from "@/components/dashboard/teacher-dashboard";
import { UserDashboard } from "@/components/dashboard/user-dashboard";

export default async function DashboardPage() {
  // proxy.ts already keeps signed-out visitors out
  const user = await getCurrentUser();
  if (!user) {
    notFound();
  }

  const isAdmin = hasAdminAccess(user.role);
  const isTeacher = hasTeacherAccess(user.role);
  const org = user.organizationGuid;

  // Drafts are visible only to the people who can manage posts
  // Contact messages hold visitors' personal data, so students never load them
  // Bookings exist only in the main org; null hides the section elsewhere
  // A failed read of bug reports shows a message in their card, not an error page
  const [
    announcements,
    blogPosts,
    contactMessages,
    bookings,
    orphanOrgs,
    openBugs,
  ] = await Promise.all([
    getAnnouncements(org),
    getBlogPosts({ includeDrafts: isTeacher, organizationGuid: org }),
    isTeacher ? getContactMessages(org) : Promise.resolve([]),
    canManageBookings(user)
      ? getPendingBookings(org).then((pending) => ({ pending }))
      : Promise.resolve(null),
    isAdmin ? getOrganizationsWithoutTeacher() : Promise.resolve([]),
    isAdmin
      ? getOpenBugReports(5).catch((error: unknown) => {
          console.error(error);
          return null;
        })
      : Promise.resolve(null),
  ]);

  if (isAdmin) {
    return (
      <AdminDashboard
        announcements={announcements}
        blogPosts={blogPosts}
        contactMessages={contactMessages}
        bookings={bookings}
        organizationsWithoutTeacher={orphanOrgs}
        openBugs={openBugs}
      />
    );
  }

  if (isTeacher) {
    return (
      <TeacherDashboard
        announcements={announcements}
        blogPosts={blogPosts}
        contactMessages={contactMessages}
        bookings={bookings}
      />
    );
  }

  return <UserDashboard announcements={announcements} blogPosts={blogPosts} />;
}
