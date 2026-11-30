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
  type NewPasswordValues,
  useRevealed,
} from "@/components/password-input";
import { changePassword } from "@/lib/actions";
import { panelClassName } from "./constants";
import { FormFooter } from "./form-footer";
import { PasswordChanged } from "./password-changed";

export function ChangePasswordForm() {
  const t = useDictionary().changePassword;
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { revealed, anyRevealed, toggle } =
    useRevealed<keyof NewPasswordValues>();
  const form = useForm<NewPasswordValues>();

  async function submit(data: NewPasswordValues) {
    setFormError(null);
    const result = await changePassword(data.password);
    if ("error" in result) {
      setFormError(result.error);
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
