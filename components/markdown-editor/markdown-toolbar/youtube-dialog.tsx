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
import { useDictionary } from "@/components/i18n-provider";
import type { useYoutubeInsert } from "./use-youtube-insert";

type YoutubeDialogProps = ReturnType<typeof useYoutubeInsert> & {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
};

export function YoutubeDialog({
  textareaRef,
  youtubeOpen,
  youtubeUrl,
  youtubeError,
  openYoutube,
  changeUrl,
  submitYoutube,
  insertPendingYoutube,
}: YoutubeDialogProps) {
  const dictionary = useDictionary();
  const t = dictionary.markdownEditor;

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
              value={youtubeUrl}
              onChange={(e) => changeUrl(e.target.value)}
              aria-invalid={!!youtubeError}
              autoFocus
            />
            {youtubeError && (
              <p className="text-sm text-destructive">{youtubeError}</p>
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
