"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { ImageIcon, SquarePlay } from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { useDictionary } from "@/components/i18n-provider";
import { MdThemePicker } from "@/components/markdown-editor/md-theme-picker";
import { FORMAT_ACTIONS, type ToolbarAction } from "./constants";
import { ToolbarButton } from "./toolbar-button";
import { useYoutubeInsert } from "./use-youtube-insert";
import { YoutubeDialog } from "./youtube-dialog";

interface MarkdownToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  onPickImage: () => void;
  /** Extra buttons after the built-in ones (e.g. the lesson editor's quiz button). */
  children?: ReactNode;
}

export function MarkdownToolbar({
  textareaRef,
  onPickImage,
  children,
}: MarkdownToolbarProps) {
  const dictionary = useDictionary();
  const t = dictionary.markdownEditor;
  const youtube = useYoutubeInsert(textareaRef);
  // The color picker opens under the whole toolbar, over the text, not the preview
  const toolbarRef = useRef<HTMLDivElement>(null);

  function run(action: ToolbarAction) {
    if (textareaRef.current) {
      action.run(textareaRef.current);
    }
  }

  return (
    <div
      ref={toolbarRef}
      className="flex flex-wrap items-center gap-0.5 border-b border-input p-1"
    >
      {FORMAT_ACTIONS.map((group, i) => (
        <div key={i} className="flex items-center gap-0.5">
          {i > 0 && (
            <Separator
              orientation="vertical"
              className="mx-1 h-5 self-center"
            />
          )}
          {group.map((action) => (
            <ToolbarButton
              key={action.label}
              label={t.toolbar[action.label]}
              icon={action.icon}
              onClick={() => run(action)}
            />
          ))}
        </div>
      ))}
      <Separator orientation="vertical" className="mx-1 h-5 self-center" />
      <ToolbarButton
        label={t.toolbar.image}
        icon={ImageIcon}
        // A small picture in the Markdown colors: blue frame, yellow sun, green hill
        iconClassName="[&>circle]:stroke-(--md-strong) [&>path]:stroke-(--md-code) [&>rect]:stroke-(--md-link)"
        onClick={onPickImage}
      />
      <ToolbarButton
        label={t.toolbar.youtube}
        icon={SquarePlay}
        iconClassName="text-destructive"
        onClick={() => youtube.openYoutube(true)}
      />
      {children}
      <span className="ml-auto">
        <MdThemePicker anchor={toolbarRef} />
      </span>

      <YoutubeDialog textareaRef={textareaRef} {...youtube} />
    </div>
  );
}
