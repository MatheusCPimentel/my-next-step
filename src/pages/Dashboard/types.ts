export interface Activity {
  id: string;
  kind: "moved" | "added" | "discarded";
  company: string;
  target?: string;
  timeAgo: string;
}
