import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDictionary } from "@/components/i18n-provider";

/** Shown once the password is saved. */
export function DoneCard() {
  const router = useRouter();
  const t = useDictionary().setPassword;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">{t.doneTitle}</CardTitle>
        <CardDescription>{t.doneDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button className="w-full" onClick={() => router.push("/")}>
          {t.goToLogin}
        </Button>
      </CardContent>
    </Card>
  );
}
