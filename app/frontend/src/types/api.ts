export interface LoginRequest {
  code: string;
  redirectUri: string;
}

export interface GetKeywordsParams {
  newsCategory: string;
}

export interface KeywordItem {
  keyword: string;
  count: number;
}

export interface KeywordsApiResponse {
  keywords: KeywordItem[];
}

export interface GetLearningWordsParams {
  category: string;
  subCategory: string;
  difficulty: 'low' | 'medium' | 'high';
  count: number;
}

export interface LearningWordApiItem {
  word: string;
  korean: string;
  ipa: string;
}

export interface LearningWordsApiResponse {
  keywords: LearningWordApiItem[];
}

export interface SubmitAnswerFormData {
  audioFile: File;
  sentence: string;
  words: string[];
  category: string;
  keyword: string;
  difficulty: string;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, unknown>;
}

export interface PhonemeScore {
  target: string;
  actual: string;
  score: number;
  feedback: string;
}

export interface WordAnalysis {
  answer: string;
  submit: string;
  score: number;
  feedback: string;
  phonemes: PhonemeScore[];
}

export interface GrammarCheck {
  original: string;
  corrected: string;
  score: number;
  errors: number;
  feedback: string;
}

export interface ContextCheck {
  original: string;
  corrected: string;
  score: number;
  errors: number;
  feedback: string;
}

export interface WordUsage {
  usage_rate: number;
  used_words: string[];
  unused_words: string[];
  total_words: number;
}

export interface GradingResult {
  overall_score: number;
  recognized_text: {
    whisper: string;
    wav2vec: string;
  };
  word_analysis: WordAnalysis[];
  grammar_check: GrammarCheck;
  context_check: ContextCheck;
  word_usage: WordUsage;
  feedback: {
    strengths: string[];
    improvements: string[];
  };
  reference_answer: {
    content: string;
    content_ko: string;
  };
  referenceAnswer?: string;
}

// Wordbook Types
export interface WordbookItem {
  word: string;
  korean: string;
  ipa: string;
}

export interface WordbookPageable {
  pageNumber: number;
  pageSize: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  offset: number;
  unpaged: boolean;
  paged: boolean;
}

export interface WordbookResponse {
  content: WordbookItem[];
  pageable: WordbookPageable;
  last: boolean;
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface WordbookQueryParams {
  page?: number;
  size?: number;
  sortBy?: 'averageScore';
}

export interface AddWordsRequest {
  words: string[];
}

export interface DeleteWordsRequest {
  words: string[];
}

export interface SubmitAnswerResponse {
  success: boolean;
  message: string;
  data: {
    jsonData: GradingResult;
    referenceAnswer: string;
  };
}


// Dashboard Types
export interface ipaScoresType{
  "ipa": string,
  "minScore": number,
  "maxScore": number
}
export interface recentTotalScoresType{
  "date": string,
  "score": number
}
export interface newsCategoryScoresType{
  "category": string,
  "score": number
}
export interface DashboardData {
  ipaScores: ipaScoresType[];
  avgScores: {
    "phonemesAvgScore": number,
    "grammarAvgScore": number,
    "contextCheckAvgScore": number,
    "keywordUsageAvgScore": number
  };
  recentTotalScores: recentTotalScoresType[];
  newsCategoryScores: newsCategoryScoresType[];
  learningDates: {
    "date": string[],
    "count": number[]
  };
}
export interface ApiNewsResponse {
  status: string;
  message: string;
  data: {
    categories: Array<{
      category: string;
      articles: Array<{
        title: string;
        publishedDate: string;
        link: string;
        imageUrl: string;
        body: string;
      }>;
    }>;
  };
}