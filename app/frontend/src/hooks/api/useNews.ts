import { useState, useCallback } from 'react';
import { NewsCategory } from '@/components/molecules/NewsShadowing/NewsCategorySelect/NewsCategorySelect.types';
import { NewsArticle } from '@/components/molecules/NewsShadowing/NewsArticleList/NewsArticleList.types';
import { NewsArticleDetail } from '@/components/molecules/NewsShadowing/NewsArticleContent/NewsArticleContent.types';
import newsData from '@/assets/data/newsData.json';
import { shadowingApi } from '@/services/api/shadowing/shadowingApi';
import { ApiNewsResponse } from '@/types/api';

interface NewsData {
  categories: NewsCategory[];
  articles: { [categoryId: number]: NewsArticle[] };
  articleDetails: { [articleId: string]: NewsArticleDetail };
}

interface UseNewsReturn {
  // All data
  data: NewsData | null;
  dataLoading: boolean;
  dataError: string | null;
  fetchData: () => Promise<void>;

  // Categories
  categories: NewsCategory[];
  categoriesLoading: boolean;
  categoriesError: string | null;
  fetchCategories: () => Promise<void>;

  // Articles
  articles: NewsArticle[];
  articlesLoading: boolean;
  articlesError: string | null;
  fetchArticles: (categoryId: number) => Promise<void>;

  // Article Detail
  articleDetail: NewsArticleDetail | null;
  articleDetailLoading: boolean;
  articleDetailError: string | null;
  fetchArticleDetail: (articleId: string) => Promise<void>;

  // Clear functions
  clearArticles: () => void;
  clearArticleDetail: () => void;
}

export const useNews = (): UseNewsReturn => {
  // All data state
  const [data, setData] = useState<NewsData | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // Categories state
  const [categories, setCategories] = useState<NewsCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  // Articles state
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [articlesLoading, setArticlesLoading] = useState(false);
  const [articlesError, setArticlesError] = useState<string | null>(null);

  // Article Detail state
  const [articleDetail, setArticleDetail] = useState<NewsArticleDetail | null>(null);
  const [articleDetailLoading, setArticleDetailLoading] = useState(false);
  const [articleDetailError, setArticleDetailError] = useState<string | null>(null);

  // Fetch all data at once from JSON file
  const fetchData = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);

    try {
      
      const response = await shadowingApi.getNewsData();
      const apiData = response.data;
      // const apiData = newsData.data;

      // Transform API data to internal format
      const categories: NewsCategory[] = [
        { id: 0, name: 'BUSINESS', description: '비즈니스' },
        { id: 1, name: 'ENTERTAINMENT', description: '연예' },
        { id: 2, name: 'POLITICS', description: '정치' },
        { id: 3, name: 'SPORTS', description: '스포츠' },
        { id: 4, name: 'TECHNOLOGY', description: '기술' },
        { id: 5, name: 'WORLD', description: '세계' },
      ];

      const articles: { [categoryId: number]: NewsArticle[] } = {};
      const articleDetails: { [articleId: string]: NewsArticleDetail } = {};

      // Process each category from API data
      apiData.categories.forEach((categoryData, categoryIndex) => {
        const categoryId = categories.find(cat => cat.name === categoryData.category)?.id ?? categoryIndex;

        const categoryArticles: NewsArticle[] = categoryData.articles.map((article, index) => ({
          id: `${categoryId}_${index + 1}`,
          title: article.title,
          body: article.body,
          publishedAt: article.publishedDate,
          imageUrl: article.imageUrl
        }));

        articles[categoryId] = categoryArticles;

        categoryArticles.forEach((article) => {
          articleDetails[article.id] = {
            id: article.id,
            title: article.title,
            content: article.body||'',
            publishedAt: article.publishedAt,
            author: 'News Author',
            imageUrl: article.imageUrl || 'https://via.placeholder.com/600x400',
            category: categories.find(cat => cat.id === categoryId)?.description || 'Unknown'
          };
        });
      });

      const allData: NewsData = {
        categories,
        articles,
        articleDetails
      };

      setData(allData);
    } catch (error) {
      setDataError(error instanceof Error ? error.message : 'Failed to fetch all news data');
    } finally {
      setDataLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);

    try {
      if (data?.categories) {
        setCategories(data.categories);
      } else if (data !== null) {
        setCategories([]);
      }
    } catch (error) {
      setCategoriesError(error instanceof Error ? error.message : 'Failed to get categories');
    } finally {
      setCategoriesLoading(false);
    }
  }, [data]);

  const fetchArticles = useCallback(async (categoryId: number) => {
    setArticlesLoading(true);
    setArticlesError(null);

    try {
      if (data?.articles && data.articles[categoryId]) {
        setArticles(data.articles[categoryId]);
      } else if (data?.articles) {
        setArticles([]);
      } else if (data !== null) {
        setArticles([]);
      }
    } catch (error) {
      setArticlesError(error instanceof Error ? error.message : 'Failed to get articles');
    } finally {
      setArticlesLoading(false);
    }
  }, [data]);

  const fetchArticleDetail = useCallback(async (articleId: string) => {
    setArticleDetailLoading(true);
    setArticleDetailError(null);

    try {
      if (data?.articleDetails && data.articleDetails[articleId]) {
        setArticleDetail(data.articleDetails[articleId]);
      } else if (data?.articleDetails) {
        setArticleDetailError('Article not found');
      } else if (data !== null) {
        setArticleDetailError('Article not found');
      }
    } catch (error) {
      setArticleDetailError(error instanceof Error ? error.message : 'Failed to get article detail');
    } finally {
      setArticleDetailLoading(false);
    }
  }, [data]);

  // Clear functions
  const clearArticles = useCallback(() => {
    setArticles([]);
    setArticlesError(null);
  }, []);

  const clearArticleDetail = useCallback(() => {
    setArticleDetail(null);
    setArticleDetailError(null);
  }, []);

  return {
    // All data
    data,
    dataLoading,
    dataError,
    fetchData,

    // Categories
    categories,
    categoriesLoading,
    categoriesError,
    fetchCategories,

    // Articles
    articles,
    articlesLoading,
    articlesError,
    fetchArticles,

    // Article Detail
    articleDetail,
    articleDetailLoading,
    articleDetailError,
    fetchArticleDetail,

    // Clear functions
    clearArticles,
    clearArticleDetail,
  };
};