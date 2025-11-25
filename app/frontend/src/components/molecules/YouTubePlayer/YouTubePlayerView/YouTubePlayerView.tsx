import React, { useRef, useEffect } from 'react';
import YouTube from 'react-youtube';
import { YouTubePlayerViewProps } from './YouTubePlayerView.types';
import './YouTubePlayerView.scss';

export const YouTubePlayerView: React.FC<YouTubePlayerViewProps> = ({
  videoId,
  onReady,
  onStateChange,
  onCurrentTimeChange,
  seekToTime,
  loopEndTime,
  shouldPause,
  onPauseComplete,
  height = '100%',
  width = '100%'
}) => {
  const playerRef = useRef<any>(null);
  const loopStartTime = useRef<number | undefined>(undefined);

  const opts = {
    height,
    width,
    playerVars: {
      autoplay: 0,
      controls: 1,
      rel: 0,
      showinfo: 0,
      modestbranding: 1,
    },
  };

  const handleReady = (event: any) => {
    playerRef.current = event.target;
    onReady?.(event);
  };

  // Set up interval to track current time and handle looping
  useEffect(() => {
    const interval = setInterval(() => {
      if (playerRef.current) {
        const currentTime = playerRef.current.getCurrentTime();
        onCurrentTimeChange?.(currentTime);

        // Loop back to start when reaching end of subtitle segment (start + duration)
        if (loopStartTime.current !== undefined &&
            loopEndTime !== undefined &&
            currentTime >= loopEndTime) {
          playerRef.current.seekTo(loopStartTime.current);
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [onCurrentTimeChange, loopEndTime]);

  const handleStateChange = (event: any) => {
    onStateChange?.(event);
  };

  useEffect(() => {
    if (seekToTime !== undefined && playerRef.current) {
      playerRef.current.seekTo(seekToTime);
      playerRef.current.playVideo(); // 자막 클릭 시 재생
      loopStartTime.current = seekToTime; // 루프 시작 시간 저장
    }
  }, [seekToTime]);

  useEffect(() => {
    if (shouldPause && playerRef.current) {
      playerRef.current.pauseVideo();
      onPauseComplete?.();
    }
  }, [shouldPause, onPauseComplete]);

  if (!videoId) {
    return (
      <div className="youtube-player-view">
        <div className="youtube-player-view__placeholder">
          Select a video to start playing
        </div>
      </div>
    );
  }

  return (
    <div className="youtube-player-view">
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="youtube-player-view__player"
      />
    </div>
  );
};