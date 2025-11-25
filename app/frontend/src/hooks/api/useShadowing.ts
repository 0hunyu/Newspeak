import { Subtitle } from '@/components/molecules/YouTubePlayer/SubtitleList';
import { shadowingApi } from '@/services/api/shadowing/shadowingApi';
import { useCallback, useState } from 'react';
import youtubeSubtitlesData from '@assets/data/youtubeSubtitlesData.json'
import { ApiError, WordAnalysis } from '@/types/api';
import { useDispatch } from 'react-redux';
import { AppDispatch, AppRootState } from '@/store/store';
import { submitAnswerFailure, submitAnswerStart, submitAnswerSuccess } from '@/store/slices/learningSlice';
import { useSelector } from 'react-redux';
import youtubeEvalData from '@assets/data/youtubeEvalData.json'

export const useShadowing = () => {
  const dispatch = useDispatch<AppDispatch>();
  const state = useSelector((state: AppRootState) => state.learning);

  const [subtitles, setSubtitles] = useState<Subtitle[]>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [wordAnalysis, setWordAnalysis] = useState<WordAnalysis[]>([]);

  const fetchSubtitles = async (category: string, videoId: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      // const response = await shadowingApi.getSubtitles(videoId);
      // if (response.data) {
      //   setSubtitles(response.data);
      // } else {
      //   throw new Error(response.message || '자막 데이터를 불러올 수 없습니다.');
      // }

      // setSubtitles(youtubeSubtitlesData);

      const data = await import(`@assets/data/scripts/${category}/${videoId}.json`);
      setSubtitles(data.default.transcript.snippets);
    } catch (error: unknown) {
      console.log(error);
      const errorMessage = error instanceof Error ? error.message : '자막 데이터를 불러올 수 없습니다.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };
  
  const clearSubtitles = () => {
    setSubtitles([]);
  }
  const clearWordAnalysis = () => {
    setWordAnalysis([]);
  }

  // Type Guards
  const isError = (error: unknown): error is Error => {
    return error instanceof Error;
  };
  
  const isApiError = (error: unknown): error is ApiError => {
    return typeof error === 'object' && error !== null && 'message' in error;
  };

  const extractErrorMessage = (error: unknown): string => {
    if (isApiError(error)) {
      return error.message;
    }
    if (isError(error)) {
      return error.message;
    }
    return '알 수 없는 오류가 발생했습니다.';
  };

  const submitAnswer = useCallback(async (audioBlob: Blob, text: string): Promise<any> => {
    // setWordAnalysis(youtubeEvalData.data.jsonData.word_analysis);
    // return youtubeEvalData.data;
    try {
      dispatch(submitAnswerStart());

      if (!audioBlob) {
        throw new Error('녹음 데이터가 없습니다.');
      }

      const formData = new FormData();
      const audioFile = new File(
        [audioBlob],
        'answer.wav',
        { type: 'audio/wav' }
      );

      formData.append('speechAnswer', audioFile);
      formData.append('script', text);

      const response = await shadowingApi.submitAnswer(formData);

      if (response.data && response.data.jsonData) {
        setWordAnalysis(response.data.jsonData.word_analysis);
        return response.data;
      } else {
        throw new Error(response.message || '답변 제출 실패');
      }
    } catch (error: unknown) {
      dispatch(submitAnswerFailure(extractErrorMessage(error)));
      throw error;
    }
  }, [dispatch, state.currentSession]);

  return {
    isLoading,
    error,
    fetchSubtitles,
    clearSubtitles,
    subtitles,
    wordAnalysis,
    submitAnswer,
    clearWordAnalysis,
  };
};