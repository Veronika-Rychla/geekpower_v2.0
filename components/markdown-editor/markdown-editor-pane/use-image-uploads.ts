import {
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
  type RefObject,
} from "react";

import { insertBlock } from "@/components/markdown-editor/markdown-editing";
import {
  isUploadableImage,
  uploadImage,
} from "@/components/markdown-editor/upload-image";
import { useDictionary } from "@/components/i18n-provider";
import type { ImageFolder } from "@/lib/cloudinary";
import { altFromFileName, imageFiles, replacePlaceholder } from "./lib";

interface ImageUploadsOptions {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  getValue: () => string;
  setValue: (value: string) => void;
  imageFolder: ImageFolder;
  onUploadingChange: (count: number) => void;
}

/** Uploads pasted, dropped or picked images, with a placeholder in the text meanwhile. */
export function useImageUploads(options: ImageUploadsOptions) {
  const { textareaRef, imageFolder, onUploadingChange } = options;
  const t = useDictionary().markdownEditor;
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadingCount, setUploadingCount] = useState(0);
  const uploadCounter = useRef(0);
  const uploadingRef = useRef(0);

  function changeUploading(delta: number) {
    uploadingRef.current += delta;
    setUploadingCount(uploadingRef.current);
    onUploadingChange(uploadingRef.current);
  }

  async function uploadImages(files: File[]) {
    const textarea = textareaRef.current;
    if (!textarea || files.length === 0) return;

    const images = files.filter(isUploadableImage);
    if (images.length < files.length) {
      setUploadError(t.onlyImages);
    } else {
      setUploadError(null);
    }
    if (images.length === 0) return;

    const jobs = images.map((file) => {
      const alt = altFromFileName(file.name);
      const placeholder = `![Nahrávám ${alt} (${++uploadCounter.current})…]()`;
      return { file, alt, placeholder };
    });
    insertBlock(textarea, jobs.map((job) => job.placeholder).join("\n\n"));
    changeUploading(jobs.length);

    await Promise.all(
      jobs.map(async ({ file, alt, placeholder }) => {
        let replacement = "";
        try {
          const url = await uploadImage(file, imageFolder, t);
          replacement = `![${alt}](${url})`;
        } catch (error) {
          setUploadError(
            `${file.name}: ${error instanceof Error ? error.message : t.uploadFailed}`,
          );
        }
        replacePlaceholder(options, placeholder, replacement);
        changeUploading(-1);
      }),
    );
  }

  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const files = imageFiles(event.clipboardData.files);
    if (files.length === 0) return; // normal text paste
    event.preventDefault();
    void uploadImages(files);
  }

  function onDragOver(event: DragEvent<HTMLTextAreaElement>) {
    if (event.dataTransfer.types.includes("Files")) {
      event.preventDefault();
    }
  }

  function onDrop(event: DragEvent<HTMLTextAreaElement>) {
    const files = imageFiles(event.dataTransfer.files);
    if (files.length === 0) return;
    event.preventDefault();
    void uploadImages(files);
  }

  return {
    uploadError,
    uploadingCount,
    uploadImages,
    onPaste,
    onDragOver,
    onDrop,
  };
}
