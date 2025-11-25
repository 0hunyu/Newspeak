export interface NewsCategorySelectProps {
  categories: NewsCategory[];
  onCategorySelect: (categoryId: number) => void;
  selectedCategoryId?: number;
  loading?: boolean;
  error?: string;
}

export interface NewsCategory {
  id: number;
  name: string;
  description?: string;
}