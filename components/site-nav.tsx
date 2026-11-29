"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { hasAdminAccess, hasTeacherAccess } from "@/lib/utils";
import { useDictionary } from "@/components/i18n-provider";

/** `showBookings`: the user manages the website's bookings (canManageBookings, decided on the server). */
export function useNavLinks(showBookings = false) {
  const { data: session } = useSession();
  const t = useDictionary().nav;

  if (!session?.user) {
    return null;
  }

  return [
    { href: "/courses", label: t.courses },
    ...(hasTeacherAccess(session.user.role)
      ? [{ href: "/students", label: t.students }]
      : []),
    ...(showBookings ? [{ href: "/bookings", label: t.bookings }] : []),
    { href: "/practice", label: t.practice },
    { href: "/dictionary", label: t.dictionary },
    { href: "/extra", label: t.extra },
    { href: "/blog", label: t.blog },
    ...(hasAdminAccess(session.user.role)
      ? [{ href: "/admin", label: t.admin }]
      : []),
  ];
}

export function SiteNav({ showBookings = false }: { showBookings?: boolean }) {
  const links = useNavLinks(showBookings);

  if (!links) {
    return null;
  }

  return (
    <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="transition-colors hover:text-foreground"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
