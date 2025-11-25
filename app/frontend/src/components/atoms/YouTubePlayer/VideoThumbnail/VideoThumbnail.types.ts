export interface VideoThumbnailProps {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  channelTitle: string;
  duration?: string;
  viewCount?: string;
  publishedAt?: string;
  onClick: (videoId: string) => void;
  selected?: boolean;
}