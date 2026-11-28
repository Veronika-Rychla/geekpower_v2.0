export interface LessonFields {
  title: string;
  slug: string;
  isDraft: boolean;
}

export interface LessonDialogProps {
  /** Pass an existing lesson to edit it; omit to create a new one. */
  lesson?: { guid: string } & LessonFields;
}
