export interface CourseFields {
  title: string;
  slug: string;
  description: string;
  isDraft: boolean;
}

export interface CourseDialogProps {
  /** Pass an existing course to edit it; omit to create a new one. */
  course?: { guid: string } & CourseFields;
}
