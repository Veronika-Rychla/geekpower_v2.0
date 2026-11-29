"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { GuardedBox } from "@/components/password-input";
import { DevLogins } from "./dev-logins";
import { PasswordField } from "./password-field";
import type { DevLogin } from "./types";

export function LoginForm({ devLogins = [] }: { devLogins?: DevLogin[] }) {
  const router = useRouter();
  const dictionary = useDictionary();
  const t = dictionary.login;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<boolean>();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    await logIn(email, password);
  }

  async function logIn(email: string, password: string) {
    setError(null);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!result || result.error) {
      setError(t.invalid);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <GuardedBox revealed={revealed}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{t.title}</CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{dictionary.common.email}</Label>
              <Input
                id="email"
                type="email"
                placeholder={dictionary.common.emailPlaceholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <PasswordField
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              revealed={revealed}
              onToggle={() => setRevealed(!revealed)}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="mt-2 w-full">
              {t.submit}
            </Button>
          </form>
          {devLogins.length > 0 && (
            <DevLogins devLogins={devLogins} onPick={logIn} />
          )}
        </CardContent>
      </Card>
    </GuardedBox>
  );
}
