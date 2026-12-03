export interface ContactMessage {
  guid: string;
  name: string;
  email: string;
  message: string;
  createdAt: string; // timestamptz
  resolved: boolean;
}
