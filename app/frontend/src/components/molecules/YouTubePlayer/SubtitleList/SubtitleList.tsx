import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { SubtitleItem } from '../../../atoms/YouTubePlayer/SubtitleItem';
import { SubtitleListProps } from './SubtitleList.types';
import './SubtitleList.scss';

export const SubtitleList: React.FC<SubtitleListProps> = ({
  subtitles,
  currentTime,
  onSubtitleClick,
  onIndexChange,
  loading = false,
  error
}) => {
  const activeRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // 자막이 변경될 때 currentIndex를 0으로 초기화
  useEffect(() => {
    setCurrentIndex(0);
  }, [subtitles]);

  const activeIndex = useMemo(() => {
    return subtitles.findIndex(
      (subtitle) => currentTime >= subtitle.start && currentTime <= subtitle.start + subtitle.duration
    );
  }, [subtitles, currentTime]);

  // 자동 자막 변경 비활성화 - 수동으로만 변경되도록 함
  // useEffect(() => {
  //   if (activeIndex >= 0) {
  //     setCurrentIndex(activeIndex);
  //     onIndexChange?.(activeIndex);
  //   }
  // }, [activeIndex, onIndexChange]);

  const Loading = () => {
    return (
      <div className="subtitle-list__loading">
        Loading subtitles...
      </div>
    );
  }

  const Error = () => {
    return (
      <div className="subtitle-list__error">
        Error loading subtitles: {error}
      </div>
    );
  }

  const NoSubtitles = () => {
    return (
      <div className="subtitle-list__empty">
        No subtitles available for this video.
      </div>
    );
  }
  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      onIndexChange?.(newIndex);
    }
  }, [currentIndex, onIndexChange]);

  const handleNext = useCallback(() => {
    if (currentIndex < subtitles.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      onIndexChange?.(newIndex);
    }
  }, [currentIndex, subtitles.length, onIndexChange]);

  const currentSubtitle = useMemo(() => {
    return subtitles[currentIndex];
  }, [subtitles, currentIndex]);

  const subtitlesComponent = useMemo(() => {
    if (subtitles.length === 0) return null;

    return (
      <div className="subtitle-list__carousel">
        <div className="subtitle-list__navigation">
          <button
            className="subtitle-list__nav-btn subtitle-list__nav-btn--prev"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            ‹
          </button>
          <button
            className="subtitle-list__nav-btn subtitle-list__nav-btn--next"
            onClick={handleNext}
            disabled={currentIndex === subtitles.length - 1}
          >
            ›
          </button>
        </div>
        <div className="subtitle-list__content">
          {subtitles&&
            <SubtitleItem
              ref={activeRef}
              text={currentSubtitle?.text || ''}
              startTime={currentSubtitle?.start || 0}
              endTime={(currentSubtitle?.start || 0) + (currentSubtitle?.duration || 0)}
              isActive={currentIndex === activeIndex}
              onClick={onSubtitleClick}
              idx={currentIndex}
            />
          }
        </div>
      </div>
    );
  }, [currentSubtitle, currentIndex, activeIndex, handlePrevious, handleNext, subtitles.length, onSubtitleClick]);

  return (
    <div className="subtitle-list">
      <div className="subtitle-list__header">
        <h3>Subtitles</h3>
        {subtitles.length != 0 &&
          <div className="subtitle-list__counter">
            {currentIndex + 1} / {subtitles.length}
          </div>
        }
      </div>
      { loading ? <Loading />
        : error ? <Error />
        : subtitles.length === 0 ? <NoSubtitles />
        : subtitlesComponent
      }
    </div>
  );
};