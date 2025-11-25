import React from 'react';
import { VideoThumbnailProps } from './VideoThumbnail.types';
import './VideoThumbnail.scss';

export const VideoThumbnail: React.FC<VideoThumbnailProps> = ({
  videoId,
  title,
  thumbnailUrl,
  channelTitle,
  duration,
  viewCount,
  publishedAt,
  onClick,
  selected = false
}) => {
  const handleClick = () => {
    onClick(videoId);
  };

  return (
    <div
      className={`video-thumbnail ${selected ? 'video-thumbnail--selected' : ''}`}
      onClick={handleClick}
    >
      <div className="video-thumbnail__image-container">
        <img
          src={thumbnailUrl}
          alt={title}
          className="video-thumbnail__image"
        />
        {duration && (
          <span className="video-thumbnail__duration">{duration}</span>
        )}
      </div>

      <div className="video-thumbnail__content">
        <h3 className="video-thumbnail__title">{title}</h3>
        <p className="video-thumbnail__channel">{channelTitle}</p>

        <div className="video-thumbnail__meta">
          {viewCount && <span className="video-thumbnail__views">{viewCount} views</span>}
          {publishedAt && <span className="video-thumbnail__date">{publishedAt}</span>}
        </div>
      </div>
    </div>
  );
};