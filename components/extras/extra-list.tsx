import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDictionary } from "@/lib/dictionary";
import type { ExtraMeta } from "@/lib/extras";
import { fill } from "@/lib/i18n";

/** A student's view of /extra: every published Extra of their org. */
export async function ExtraList({ extras }: { extras: ExtraMeta[] }) {
  const t = (await getDictionary()).extras;

  return (
    <>
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <div className="flex flex-col gap-4">
        {extras.map((extra) => (
          <Link key={extra.guid} href={`/extra/${extra.slug}`}>
            <Card className="transition-colors hover:bg-muted">
              <CardHeader>
                <CardTitle>{extra.title}</CardTitle>
                <CardDescription>
                  {fill(t.sectionCount, { count: extra.sections.length })}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
        {extras.length === 0 && (
          <p className="text-sm text-muted-foreground">{t.none}</p>
        )}
      </div>
    </>
  );
}
