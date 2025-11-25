export interface VideoSearchResult {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  channelTitle: string;
  duration?: string;
  viewCount?: string;
  publishedAt?: string;
}

export interface VideoSearchResultsProps {
  results: VideoSearchResult[];
  selectedVideoId?: string;
  onVideoSelect: (videoId: string) => void;
  loading?: boolean;
  error?: string;
}