import React, { useEffect } from 'react';
import { VideoThumbnail } from '../../../atoms/YouTubePlayer/VideoThumbnail';
import { VideoSearchResultsProps } from './VideoSearchResults.types';
import './VideoSearchResults.scss';

export const VideoSearchResults: React.FC<VideoSearchResultsProps> = ({
  results,
  selectedVideoId,
  onVideoSelect,
  loading = false,
  error
}) => {

  useEffect(()=>{
    // console.log(
    //   results.map(result => `'${result.videoId}'`).join(",")
    // );
  },[results]);
  if (loading) {
    return (
      <div className="video-search-results">
        <div className="video-search-results__loading">
          Loading search results...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-search-results">
        <div className="video-search-results__error">
          Error: {error}
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className="video-search-results">
        <div className="video-search-results__empty">
          No videos found. Try searching with different keywords.
        </div>
      </div>
    );
  }

  return (
    <div className="video-search-results">
      <div className="video-search-results__list">
        {results.map((video) => (
          <VideoThumbnail
            key={video.videoId}
            videoId={video.videoId}
            title={video.title}
            thumbnailUrl={video.thumbnailUrl}
            channelTitle={video.channelTitle}
            duration={video.duration}
            viewCount={video.viewCount}
            publishedAt={video.publishedAt}
            onClick={onVideoSelect}
            selected={video.videoId === selectedVideoId}
          />
        ))}
      </div>
    </div>
  );
};