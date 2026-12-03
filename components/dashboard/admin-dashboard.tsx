import type {
  AnnouncementView,
  BugReport,
  BlogMessage,
  ContactMessage,
} from "@/lib/types";
import {
  BookingsSection,
  type BookingsSectionProps,
} from "@/components/bookings/bookings-section";
import { AnnouncementDialog } from "@/components/announcements/announcement-dialog";
import { AnnouncementList } from "@/components/announcements/announcement-list";
import {
  BlogPostList,
  NewBlogPostLink,
} from "@/components/blog/blog-post-list";
import { BugReportsSection } from "@/components/bug-reports/bug-reports-section";
import { ContactMessagesSection } from "@/components/contact/contact-messages-section";
import { DashboardSection } from "@/components/dashboard/dashboard-section";
import { NoTeacherSection } from "@/components/dashboard/no-teacher-section";
import { getDictionary } from "@/lib/dictionary";
import type { OrganizationOption } from "@/lib/organizations";

interface AdminDashboardProps {
  announcements: AnnouncementView[];
  blogPosts: BlogMessage[];
  contactMessages: ContactMessage[];
  /** The bookings card's data; null outside the main org. */
  bookings: BookingsSectionProps | null;
  /** Orgs with no teacher; the warning section shows only when there are some. */
  organizationsWithoutTeacher: OrganizationOption[];
  /** Open bug reports for their card; null when loading them failed. */
  openBugs: { reports: BugReport[]; count: number } | null;
}

export async function AdminDashboard({
  announcements,
  blogPosts,
  contactMessages,
  bookings,
  organizationsWithoutTeacher,
  openBugs,
}: AdminDashboardProps) {
  const t = (await getDictionary()).dashboard;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-6 py-8">
      <h1 className="text-2xl font-semibold">{t.adminTitle}</h1>
      <div className="flex flex-wrap gap-6">
        {organizationsWithoutTeacher.length > 0 && (
          <NoTeacherSection organizations={organizationsWithoutTeacher} />
        )}
        <DashboardSection
          title={t.announcements}
          actions={<AnnouncementDialog />}
        >
          <AnnouncementList announcements={announcements} canManage />
        </DashboardSection>
        <DashboardSection title={t.blog} actions={<NewBlogPostLink />}>
          <BlogPostList posts={blogPosts} canManage />
        </DashboardSection>
        {bookings && <BookingsSection {...bookings} />}
        <ContactMessagesSection messages={contactMessages} canDelete />
        <BugReportsSection openBugs={openBugs} />
      </div>
    </div>
  );
}
