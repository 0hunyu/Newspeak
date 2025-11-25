export interface NewsArticleListProps {
  articles: NewsArticle[];
  categoryName: string;
  onArticleSelect: (articleId: string) => void;
  onBackToCategories: () => void;
  loading?: boolean;
  error?: string;
}

export interface NewsArticle {
  id: string;
  title: string;
  body?: string;
  publishedAt: string;
  imageUrl?: string;
}