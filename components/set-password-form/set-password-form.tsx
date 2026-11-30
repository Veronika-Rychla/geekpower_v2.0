"use client";

import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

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
import {
  GuardedBox,
  NewPasswordFields,
  type NewPasswordValues,
  useRevealed,
} from "@/components/password-input";
import { DoneCard } from "./done-card";

export function SetPasswordForm({ token }: { token: string }) {
  const dictionary = useDictionary();
  const t = dictionary.setPassword;
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { revealed, anyRevealed, toggle } =
    useRevealed<keyof NewPasswordValues>();
  const form = useForm<NewPasswordValues>();
  const { isSubmitting } = form.formState;

  async function onSubmit(data: NewPasswordValues) {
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
          <FormProvider {...form}>
            <form
              className="flex flex-col gap-4"
              onSubmit={form.handleSubmit(onSubmit)}
            >
              <NewPasswordFields revealed={revealed} onToggle={toggle} />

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
          </FormProvider>
        </CardContent>
      </Card>
    </GuardedBox>
  );
}
