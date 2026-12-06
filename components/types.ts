export type Segment = { startSec: number; endSec: number; text: string };

export type Summary = {
  summary: string;
  keyPoints: string[];
  actionItems: { task: string; owner: string | null; dueDate: string | null }[];
};

export type MeetingView = {
  id: string | null;
  title?: string;
  createdAt?: string;
  durationSec?: number | null;
  transcript: string;
  segments: Segment[];
  summary: Summary | null;
  summaryError?: string;
  notice?: string; // 儲存相關的警告
  hasAudio: boolean;
};

export type MeetingListItem = {
  id: string;
  title: string;
  createdAt: string;
  durationSec: number | null;
  status: string;
  summary: string | null;
  audioFilename: string | null;
  audioSize: number | null;
};

export const card = "rounded-3xl border border-line bg-card p-5 shadow-[0_1px_0_rgba(22,19,15,0.04)] sm:p-7";
