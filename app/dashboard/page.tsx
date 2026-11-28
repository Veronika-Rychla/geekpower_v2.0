import { notFound } from "next/navigation";

import { canManageBookings, getCurrentUser } from "@/lib/guards";
import { getMeetingUrl, getPendingBookings } from "@/lib/bookings";
import { hasAdminAccess, hasTeacherAccess } from "@/lib/utils";
import { getAnnouncements } from "@/lib/announcements";
import { getBlogPosts } from "@/lib/blog";
import { getContactMessages } from "@/lib/contact";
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
  const [announcements, blogPosts, contactMessages, bookings] =
    await Promise.all([
      getAnnouncements(org),
      getBlogPosts({ includeDrafts: isTeacher, organizationGuid: org }),
      isTeacher ? getContactMessages(org) : Promise.resolve([]),
      canManageBookings(user)
        ? Promise.all([getPendingBookings(org), getMeetingUrl(org)]).then(
            ([pending, meetingUrl]) => ({
              pending,
              meetingUrl,
            }),
          )
        : Promise.resolve(null),
    ]);

  if (isAdmin) {
    return (
      <AdminDashboard
        announcements={announcements}
        blogPosts={blogPosts}
        contactMessages={contactMessages}
        bookings={bookings}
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
