import { useRef, useState } from "react";

import {
  isUploadableImage,
  uploadImage,
} from "@/components/markdown-editor/upload-image";
import { useDictionary } from "@/components/i18n-provider";
import { BUG_SCREENSHOTS_MAX_COUNT } from "@/lib/types";
import { useUnsentUploads } from "./use-unsent-uploads";

export interface Screenshot {
  key: number;
  /** A local preview while uploading, then the Cloudinary URL. */
  src: string;
  /** Set once the upload has finished. */
  url: string | null;
}

/**
 * Screenshots picked in the report form, uploaded to Cloudinary right away. Ones removed,
 * or left when the form closes unsent, are deleted again.
 */
export function useScreenshots() {
  const t = useDictionary().markdownEditor;
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [error, setError] = useState<string | null>(null);
  const counter = useRef(0);
  const unsent = useUnsentUploads();

  function drop(key: number) {
    setScreenshots((list) => list.filter((shot) => shot.key !== key));
  }

  function remove(key: number) {
    const url = screenshots.find((shot) => shot.key === key)?.url;
    if (url) unsent.removed(url);
    drop(key);
  }

  async function upload(file: File) {
    const key = ++counter.current;
    const preview = URL.createObjectURL(file);
    setScreenshots((list) => [...list, { key, src: preview, url: null }]);
    try {
      const url = await uploadImage(file, "bug-reports", t);
      unsent.uploaded(url);
      setScreenshots((list) =>
        list.map((shot) => (shot.key === key ? { key, src: url, url } : shot)),
      );
    } catch (uploadError) {
      drop(key);
      setError(
        `${file.name}: ${uploadError instanceof Error ? uploadError.message : t.uploadFailed}`,
      );
    } finally {
      URL.revokeObjectURL(preview);
    }
  }

  function add(files: File[]) {
    const images = files.filter(isUploadableImage);
    setError(images.length < files.length ? t.onlyImages : null);
    const room = BUG_SCREENSHOTS_MAX_COUNT - screenshots.length;
    images.slice(0, Math.max(room, 0)).forEach((file) => void upload(file));
  }

  const uploading = screenshots.some((shot) => shot.url === null);
  const urls = screenshots.flatMap((shot) => (shot.url ? [shot.url] : []));
  return {
    screenshots,
    error,
    uploading,
    urls,
    add,
    remove,
    markSent: unsent.markSent,
  };
}
