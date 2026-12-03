"use client";

import { useRef } from "react";
import { ImagePlus, Loader2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useDictionary } from "@/components/i18n-provider";
import { ACCEPTED_IMAGE_TYPES } from "@/components/markdown-editor/upload-image";
import { fill } from "@/lib/i18n";
import { BUG_SCREENSHOTS_MAX_COUNT } from "@/lib/types";
import type { useScreenshots } from "./use-screenshots";

/** Thumbnails of the picked screenshots, with a button to add more. */
export function ScreenshotPicker({
  screenshots,
  error,
  add,
  remove,
}: ReturnType<typeof useScreenshots>) {
  const t = useDictionary().bugReports;
  const input = useRef<HTMLInputElement>(null);
  const full = screenshots.length >= BUG_SCREENSHOTS_MAX_COUNT;

  return (
    <div className="flex flex-col gap-2">
      <Label>{t.screenshots}</Label>
      {screenshots.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {screenshots.map((shot, index) => (
            <li
              key={shot.key}
              className="relative aspect-square overflow-hidden rounded-md border bg-muted"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a local preview or Cloudinary */}
              <img
                src={shot.src}
                alt={fill(t.screenshotAlt, { number: index + 1 })}
                className="size-full object-cover"
              />
              {shot.url === null ? (
                <span className="absolute inset-0 flex items-center justify-center bg-background/60">
                  <Loader2 className="size-5 animate-spin" />
                </span>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="icon-xs"
                  className="absolute top-1 right-1"
                  aria-label={t.removeScreenshot}
                  onClick={() => remove(shot.key)}
                >
                  <X />
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <input
        ref={input}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES}
        multiple
        hidden
        onChange={(event) => {
          add(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={full}
        onClick={() => input.current?.click()}
      >
        <ImagePlus />
        {t.addScreenshots}
      </Button>
      <p className="text-xs text-muted-foreground">
        {fill(t.screenshotsHint, { max: BUG_SCREENSHOTS_MAX_COUNT })}
      </p>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
