"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { Bell, Settings } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useDictionary } from "@/components/i18n-provider";
import { hasTeacherAccess } from "@/lib/utils";

/** The user menu's way to notifications: the settings page for teachers, a dialog for students. */
export function NotificationsMenuItem({
  onOpenDialog,
}: {
  onOpenDialog: () => void;
}) {
  const { data: session } = useSession();
  const t = useDictionary().notifications;

  if (hasTeacherAccess(session?.user?.role)) {
    return (
      <DropdownMenuItem render={<Link href="/settings" />}>
        <Settings />
        {t.settingsMenuItem}
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuItem onClick={onOpenDialog}>
      <Bell />
      {t.title}
    </DropdownMenuItem>
  );
}
