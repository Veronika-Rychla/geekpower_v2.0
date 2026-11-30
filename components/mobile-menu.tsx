"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { useNavLinks } from "@/components/site-nav";
import { useDictionary } from "@/components/i18n-provider";

export function MobileMenu({
  showBookings = false,
}: {
  showBookings?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const links = useNavLinks(showBookings);
  const t = useDictionary().nav;

  if (!links) {
    return null;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="text-muted-foreground transition-colors hover:text-foreground sm:hidden"
        aria-label={t.toggleMenu}
        aria-expanded={open}
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>

      {open && (
        <div className="absolute inset-x-0 top-full z-40 border-b border-border bg-popover shadow-lg sm:hidden">
          <nav className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-6 py-4 text-sm text-muted-foreground">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-md px-2 py-2 transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}
