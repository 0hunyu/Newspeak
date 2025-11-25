import React from 'react';
import { SubtitleItemProps } from './SubtitleItem.types';
import './SubtitleItem.scss';

export const SubtitleItem: React.FC<SubtitleItemProps> = ({
  ref,
  text,
  startTime,
  endTime,
  isActive = false,
  onClick,
  idx
}) => {
  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleClick = () => {
    onClick(idx);
  };

  return (
    <div
      className={`subtitle-item ${isActive ? 'subtitle-item--active' : ''}`}
      onClick={handleClick}
    >
      <div className="subtitle-item__time">
        {formatTime(startTime)} - {formatTime(endTime)}
      </div>
      <div className="subtitle-item__text">
        {text}
      </div>
    </div>
  );
};