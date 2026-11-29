"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { setPassword } from "@/lib/actions";
import { useDictionary } from "@/components/i18n-provider";
import { GuardedBox } from "@/components/password-input";
import { DoneCard } from "./done-card";
import { PasswordFields } from "./password-fields";
import type { SetPasswordFields } from "./types";
import { useRevealed } from "./use-revealed";

export function SetPasswordForm({ token }: { token: string }) {
  const dictionary = useDictionary();
  const t = dictionary.setPassword;
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { revealed, anyRevealed, toggle } = useRevealed();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SetPasswordFields>();

  async function onSubmit(data: SetPasswordFields) {
    setFormError(null);

    const result = await setPassword(token, data.password);

    if ("error" in result) {
      setFormError(result.error);
      return;
    }

    setDone(true);
  }

  if (done) {
    return <DoneCard />;
  }

  return (
    <GuardedBox revealed={anyRevealed}>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{t.title}</CardTitle>
          <CardDescription>{t.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="flex flex-col gap-4"
            onSubmit={handleSubmit(onSubmit)}
          >
            <PasswordFields
              register={register}
              getValues={getValues}
              errors={errors}
              revealed={revealed}
              onToggle={toggle}
            />

            {formError && (
              <p className="text-sm text-destructive">{formError}</p>
            )}

            <Button
              type="submit"
              className="mt-2 w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? dictionary.common.saving : t.submit}
            </Button>
          </form>
        </CardContent>
      </Card>
    </GuardedBox>
  );
}
