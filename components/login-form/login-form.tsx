"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useDictionary } from "@/components/i18n-provider";
import { GuardedBox } from "@/components/password-input";
import { DevLogins } from "./dev-logins";
import { EmailField } from "./email-field";
import { PasswordField } from "./password-field";
import type { DevLogin, LoginFields } from "./types";

export function LoginForm({ devLogins = [] }: { devLogins?: DevLogin[] }) {
  const router = useRouter();
  const t = useDictionary().login;
  const [revealed, setRevealed] = useState<boolean>();
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({ defaultValues: { email: "", password: "" } });

  async function logIn({ email, password }: LoginFields) {
    clearErrors("root");
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (!result || result.error) {
      setError("root", { message: t.invalid });
      return;
    }
    router.push("/dashboard");
    // The header (in the root layout) was rendered signed out, and a client-side push
    // keeps layouts as they are: re-render them for the signed-in user.
    router.refresh();
  }

  return (
    <GuardedBox revealed={revealed}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{t.title}</CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4" onSubmit={handleSubmit(logIn)}>
            <EmailField
              error={errors.email?.message}
              {...register("email", { required: t.emailRequired })}
            />
            <PasswordField
              error={errors.password?.message}
              revealed={revealed}
              onToggle={() => setRevealed(!revealed)}
              {...register("password", { required: t.passwordRequired })}
            />
            {errors.root && (
              <p className="text-sm text-destructive">{errors.root.message}</p>
            )}
            <Button
              type="submit"
              className="mt-2 w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? t.submitting : t.submit}
            </Button>
          </form>
          {devLogins.length > 0 && (
            <DevLogins
              devLogins={devLogins}
              onPick={(email, password) => logIn({ email, password })}
            />
          )}
        </CardContent>
      </Card>
    </GuardedBox>
  );
}
