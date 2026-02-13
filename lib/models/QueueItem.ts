export interface QueueItem {
  id: string;
  videoId: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  durationSeconds: number;
  durationFormatted: string;
  addedAt: number;
}
