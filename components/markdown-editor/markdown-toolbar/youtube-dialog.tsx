import type { RefObject } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { parseYoutubeUrl } from "@/components/blog/markdown/remark-youtube";
import { useDictionary } from "@/components/i18n-provider";
import type { useYoutubeInsert } from "./use-youtube-insert";

type YoutubeDialogProps = ReturnType<typeof useYoutubeInsert> & {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
};

export function YoutubeDialog({
  textareaRef,
  youtubeOpen,
  form,
  openYoutube,
  submitYoutube,
  insertPendingYoutube,
}: YoutubeDialogProps) {
  const dictionary = useDictionary();
  const t = dictionary.markdownEditor;
  const error = form.formState.errors.url;

  return (
    <Dialog
      open={youtubeOpen}
      onOpenChange={openYoutube}
      onOpenChangeComplete={insertPendingYoutube}
    >
      <DialogContent finalFocus={textareaRef}>
        <DialogHeader>
          <DialogTitle>{t.youtube.title}</DialogTitle>
          <DialogDescription>{t.youtube.description}</DialogDescription>
        </DialogHeader>
        <form className="flex flex-col gap-4" onSubmit={submitYoutube}>
          <div className="flex flex-col gap-2">
            <Input
              type="url"
              placeholder="https://www.youtube.com/watch?v=…"
              aria-invalid={!!error}
              autoFocus
              {...form.register("url", {
                validate: (url) => !!parseYoutubeUrl(url) || t.youtube.invalid,
              })}
            />
            {error && (
              <p className="text-sm text-destructive">{error.message}</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>
              {dictionary.common.cancel}
            </DialogClose>
            <Button type="submit">{t.youtube.insert}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
