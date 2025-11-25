export interface NewsArticleContentProps {
  article: NewsArticleDetail;
  onBackToList: () => void;
  onTextSelect: (selectedText: string) => void;
  loading?: boolean;
  error?: string;
}

export interface NewsArticleDetail {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  author?: string;
  imageUrl?: string;
  category: string;
}