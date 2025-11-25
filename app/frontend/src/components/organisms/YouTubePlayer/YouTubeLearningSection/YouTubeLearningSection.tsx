import React, { useState, useCallback, useEffect, useRef } from 'react';
import { VideoSearchResults, VideoSearchResult } from '@/components/molecules/YouTubePlayer/VideoSearchResults';
import { YouTubePlayerView } from '@/components/molecules/YouTubePlayer/YouTubePlayerView';
import { SubtitleList } from '@/components/molecules/YouTubePlayer/SubtitleList';
import { SubtitleEvalSection } from '@/components/molecules/YouTubePlayer/SubtitleEvalSection';
import { YouTubeLearningSectionProps } from './YouTubeLearningSection.types';
import './YouTubeLearningSection.scss';
import { useShadowing } from '@/hooks/api/useShadowing';
import Card from '@/components/atoms/Card';
import Text from '@/components/atoms/Text';
import youtubeSearchSaveData from '@/assets/data/youtubeSearchSaveData.json';

export const YouTubeLearningSection: React.FC<YouTubeLearningSectionProps> = ({
}) => {
  const {
    wordAnalysis,
    fetchSubtitles,
    clearSubtitles,
    clearWordAnalysis,
    submitAnswer,
    subtitles
  } = useShadowing();
  const [searchResults, setSearchResults] = useState<VideoSearchResult[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [currentSubtitleIdx, setCurrentSubtitleIdx] = useState<number>(0);
  const [seekToTime, setSeekToTime] = useState<number | undefined>(undefined);
  const [shouldPause, setShouldPause] = useState<boolean>(false);

  const [searchLoading, setSearchLoading] = useState(false);
  const [subtitleLoading, setSubtitleLoading] = useState(false);
  const [searchError, setSearchError] = useState<string>('');
  const [subtitleError, setSubtitleError] = useState<string>('');

  const [data, setData] = useState<any>();
  const [category, setCategory] = useState<string>('');
  const selectKeyword = (keyword: 'BBC_NEWS' | 'SAMSUNG' | 'The_Simpsons' | 'We_Bare_Bears' | 'SNOOPY' | 'TED') => {
    setCategory(keyword);
    setData(youtubeSearchSaveData[keyword]);
  }

  // YouTube Data API search function
  useEffect(() => {
    setSearchLoading(true);
    setSearchError('');

    try {
      // const response = await fetch(
      //   `https://www.googleapis.com/youtube/v3/search?` +
      //   `part=snippet&maxResults=10&q=${encodeURIComponent(query)}&` +
      //   `type=video&regionCode=US&relevanceLanguage=en&key=${apiKey}`
      // );

      // if (!response.ok) {
      //   throw new Error('Failed to search videos');
      // }
      // const data = await response.json();

      // API 사용량으로 인해 개발용 임시 데이터로 설정
      // const data = youtubeSearchData;

      const results: VideoSearchResult[] = data.items.map((item: any) => ({
        videoId: item.id.videoId,
        title: item.snippet.title,
        thumbnailUrl: item.snippet.thumbnails.medium.url,
        channelTitle: item.snippet.channelTitle,
        publishedAt: new Date(item.snippet.publishedAt).toLocaleDateString()
      }));

      // const ids = data.items.map((item: any) => `'${item.id.videoId}'`).join(",");
      // console.log(ids);

      setSearchResults(results);
    } catch (error) {
      setSearchError(error instanceof Error ? error.message : 'Search failed');
    } finally {
      setSearchLoading(false);
    }
  }, [data]);

  // Load subtitles for selected video using Supadata SDK
  const loadSubtitles = useCallback(async (videoId: string) => {
    setSubtitleLoading(true);
    setSubtitleError('');

    try {
      // 자막 가져오기
      fetchSubtitles(category, videoId);

    } catch (error) {
      console.error('Subtitle loading error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setSubtitleError(`Failed to load subtitles: ${errorMessage}`);
      clearSubtitles();
    } finally {
      setSubtitleLoading(false);
    }
  }, [category]);

  const handleVideoSelect = useCallback((videoId: string) => {
    setSelectedVideoId(videoId);
    clearSubtitles();
    clearWordAnalysis();
    setCurrentTime(0);
    setCurrentSubtitleIdx(0);
    loadSubtitles(videoId);
  }, [loadSubtitles]);


  const handleSubtitleClick = useCallback((idx: number) => {
    if (subtitles && subtitles[idx]) {
      setCurrentSubtitleIdx(idx);
      setSeekToTime(subtitles[idx].start);
      // Clear seekToTime after a short delay to allow seeking
      setTimeout(() => setSeekToTime(undefined), 100);
    }
  }, [subtitles]);

  const handleIndexChange = useCallback((idx: number) => {
    clearWordAnalysis();
    setCurrentSubtitleIdx(idx);
    // Trigger pause when navigating with left/right buttons
    setShouldPause(true);
  }, []);

  const handleCurrentTimeChange = useCallback((time: number) => {
    setCurrentTime(time);
  }, []);



  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY; // 세로 스크롤 → 가로 스크롤 변환
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <div className="youtube-learning-section">
      <div className="youtube-learning-section__content">
        <div className="youtube-learning-section__left">
          <YouTubePlayerView
            videoId={selectedVideoId}
            onCurrentTimeChange={handleCurrentTimeChange}
            seekToTime={seekToTime}
            loopEndTime={subtitles && subtitles[currentSubtitleIdx] ? subtitles[currentSubtitleIdx].start + subtitles[currentSubtitleIdx].duration : undefined}
            shouldPause={shouldPause}
            onPauseComplete={() => setShouldPause(false)}
          />
          
          <div className="header">
            <div ref={scrollRef} className="keywords">
              {(Object.keys(youtubeSearchSaveData) as Array<keyof typeof youtubeSearchSaveData>).map((key) => (
                <Card key={key} onClick={()=>selectKeyword(key)}>
                  <Text size='sm'>{key}</Text>
                </Card>
              ))}
            </div>
          </div>
          {data ?
          <VideoSearchResults
            results={searchResults}
            selectedVideoId={selectedVideoId}
            onVideoSelect={handleVideoSelect}
            loading={searchLoading}
            error={searchError}
          />
          : <Card>
              <Text>키워드를 선택 해주세요.</Text>
            </Card>
          }
        </div>

        <div className="youtube-learning-section__right">
          <SubtitleList
            subtitles={subtitles||[]}
            currentTime={currentTime}
            onSubtitleClick={handleSubtitleClick}
            onIndexChange={handleIndexChange}
            loading={subtitleLoading}
            error={subtitleError}
          />
          <SubtitleEvalSection submitAnswer={submitAnswer} wordAnalysis={wordAnalysis} subtitles={subtitles} keywordId={subtitles?subtitles[currentSubtitleIdx]?.text:''}/>
        </div>
      </div>
    </div>
  );
};