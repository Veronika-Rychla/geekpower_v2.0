import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { CardLink, clickableCardClassName } from "@/components/card-link";
import { DraftBadge } from "@/components/draft-badge";
import { useDictionary } from "@/components/i18n-provider";
import { cn } from "@/lib/utils";

interface ManageCardProps {
  title: string;
  href: string;
  isDraft: boolean;
  editing: boolean;
  /** The edit and delete buttons, shown in edit mode. */
  actions: ReactNode;
  /** Buttons shown in and out of edit mode, before the actions. */
  tools?: ReactNode;
  /** The new-section editor. */
  addSectionHref: string;
  /** The `SectionList`. */
  children: ReactNode;
}

/** A lesson or an Extra in its teacher's list, with its sections. */
export function ManageCard(props: ManageCardProps) {
  const t = useDictionary().lessons;

  return (
    <Card
      className={cn(clickableCardClassName, props.isDraft && "border-dashed")}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <CardTitle>
              <CardLink href={props.href} className="hover:underline">
                {props.title}
              </CardLink>
            </CardTitle>
            {props.isDraft && <DraftBadge />}
          </div>
          {(props.tools || props.editing) && (
            <div className="relative z-10 flex shrink-0 items-center gap-1">
              {props.tools}
              {props.editing && props.actions}
            </div>
          )}
        </div>
      </CardHeader>

      {props.children}

      {props.editing && (
        <div className="px-6 pb-4">
          <Link
            href={props.addSectionHref}
            className={buttonVariants({
              variant: "outline",
              size: "sm",
              className: "relative z-10 gap-1.5",
            })}
          >
            <Plus className="size-3.5" />
            {t.addSection}
          </Link>
        </div>
      )}
    </Card>
  );
}
