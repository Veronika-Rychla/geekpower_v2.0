export interface ExtraFields {
  title: string;
  slug: string;
  isDraft: boolean;
}

export interface ExtraDialogProps {
  /** Pass an existing Extra to edit it; omit to create a new one. */
  extra?: { guid: string } & ExtraFields;
}
