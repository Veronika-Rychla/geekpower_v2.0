import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDictionary } from "@/components/i18n-provider";
import {
  GuardedBox,
  NewPasswordFields,
  useRevealed,
} from "@/components/password-input";
import { changePassword } from "@/lib/actions";
import { type ChangePasswordValues, panelClassName } from "./constants";
import { CurrentPasswordField } from "./current-password-field";
import { FormFooter } from "./form-footer";
import { PasswordChanged } from "./password-changed";

export function ChangePasswordForm() {
  const t = useDictionary().changePassword;
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { revealed, anyRevealed, toggle } =
    useRevealed<keyof ChangePasswordValues>();
  const form = useForm<ChangePasswordValues>();

  async function submit(data: ChangePasswordValues) {
    setFormError(null);
    const result = await changePassword(data.currentPassword, data.password);
    if ("error" in result) {
      if (result.field) {
        form.setError(
          result.field,
          { message: result.error },
          { shouldFocus: true },
        );
      } else {
        setFormError(result.error);
      }
      return;
    }
    setDone(true);
  }

  if (done) {
    return <PasswordChanged />;
  }

  return (
    <GuardedBox revealed={anyRevealed}>
      <div className={panelClassName}>
        <DialogHeader>
          <DialogTitle>{t.open}</DialogTitle>
          <DialogDescription>{t.description}</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form
            className="flex flex-col gap-4"
            onSubmit={form.handleSubmit(submit)}
          >
            <CurrentPasswordField
              revealed={revealed.currentPassword}
              onToggle={() => toggle("currentPassword")}
            />
            <NewPasswordFields revealed={revealed} onToggle={toggle} />
            {formError && (
              <p role="alert" className="text-sm text-destructive">
                {formError}
              </p>
            )}
            <FormFooter submitting={form.formState.isSubmitting} />
          </form>
        </FormProvider>
      </div>
    </GuardedBox>
  );
}
