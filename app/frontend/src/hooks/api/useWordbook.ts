import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { wordbookApi } from '@/services/api/wordbook';
import {
  WordbookResponse,
  WordbookQueryParams,
  AddWordsRequest,
  DeleteWordsRequest
} from '@/types/api';
import { ApiResponse } from '@/types';

const QUERY_KEYS = {
  wordbook: (params?: WordbookQueryParams) => ['wordbook', params] as const,
};

export const useWordbook = () => {
  const queryClient = useQueryClient();

  const useGetWords = (params?: WordbookQueryParams) => {
    return useQuery<ApiResponse<WordbookResponse>, Error>({
      queryKey: QUERY_KEYS.wordbook(params),
      queryFn: () => wordbookApi.getWords(params),
      staleTime: 1000 * 60 * 5,
      gcTime: 1000 * 60 * 10,
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    });
  };

  const useAddWords = () => {
    return useMutation<ApiResponse<null>, Error, AddWordsRequest>({
      mutationFn: (data) => wordbookApi.addWords(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      },
      onError: (error) => {
        console.error('Failed to add words to wordbook:', error);
      },
    });
  };

  const useDeleteWords = () => {
    return useMutation<ApiResponse<null>, Error, DeleteWordsRequest>({
      mutationFn: (data) => wordbookApi.deleteWords(data),
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['wordbook'] });
      },
      onError: (error) => {
        console.error('Failed to delete words from wordbook:', error);
      },
    });
  };

  const useToggleFavorite = () => {
    const addWords = useAddWords();
    const deleteWords = useDeleteWords();

    const toggleFavorite = useCallback((wordId: string, isFavorite: boolean) => {
      if (isFavorite) {
        deleteWords.mutate({ words: [wordId] });
      } else {
        addWords.mutate({ words: [wordId] });
      }
    }, [addWords, deleteWords]);

    return {
      toggleFavorite,
      isLoading: addWords.isPending || deleteWords.isPending,
      error: addWords.error || deleteWords.error
    };
  };

  return {
    useGetWords,
    useAddWords,
    useDeleteWords,
    useToggleFavorite,
  };
};