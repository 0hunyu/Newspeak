import React, { useState, useEffect, useCallback, useRef } from 'react';
import { NewsDrag } from '@components/molecules/NewsShadowing/NewsDrag';
import { NewsCategorySelect } from '@components/molecules/NewsShadowing/NewsCategorySelect/NewsCategorySelect';
import { NewsArticleList } from '@components/molecules/NewsShadowing/NewsArticleList/NewsArticleList';
import { NewsArticleContent } from '@components/molecules/NewsShadowing/NewsArticleContent/NewsArticleContent';
import { NewsShadowingSectionProps } from './NewsShadowingSection.types';
import './NewsShadowingSection.scss';
import { SubtitleEvalSection } from '@/components/molecules/YouTubePlayer/SubtitleEvalSection';
import { useShadowing } from '@/hooks/api/useShadowing';
import { useNews } from '@/hooks/api/useNews';

type ViewState = 'categories' | 'articles' | 'article';

export const NewsShadowingSection: React.FC<NewsShadowingSectionProps> = () => {
  const {
    wordAnalysis,
    submitAnswer,
  } = useShadowing();

  const {
    data,
    dataLoading,
    dataError,
    fetchData,
    categories,
    categoriesLoading,
    categoriesError,
    fetchCategories,
    articles,
    articlesLoading,
    articlesError,
    fetchArticles,
    articleDetail,
    articleDetailLoading,
    articleDetailError,
    fetchArticleDetail,
    clearArticles,
    clearArticleDetail,
  } = useNews();

  const [newsText, setNewsText] = useState<string>('');
  const [viewState, setViewState] = useState<ViewState>('categories');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(0);
  const [selectedCategoryName, setSelectedCategoryName] = useState<string>('');
  const [selectedArticleId, setSelectedArticleId] = useState<string>('');

  // Initialize data on mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        await fetchData();
      } catch (error) {
        console.error('Failed to load news data:', error);
      }
    };

    initializeData();
  }, []);

  // Auto-fetch categories and articles after data is loaded
  useEffect(() => {
    if (data) {
      const loadInitialContent = async () => {
        await fetchCategories();
        await fetchArticles(0);
      };

      loadInitialContent();
    }
  }, [data]);

  useEffect(() => {
    setNewsText('');
  }, [viewState]);

  // Category selection handler
  const handleCategorySelect = useCallback(async (categoryId: number) => {
    const category = categories.find(cat => cat.id === categoryId);
    if (category) {
      setSelectedCategoryId(categoryId);
      setSelectedCategoryName(category.name);
      setViewState('articles');
      clearArticleDetail();
      await fetchArticles(categoryId);
    }
  }, [categories, fetchArticles, clearArticleDetail]);

  // Article selection handler
  const handleArticleSelect = useCallback(async (articleId: string) => {
    setSelectedArticleId(articleId);
    setViewState('article');
    await fetchArticleDetail(articleId);
  }, [fetchArticleDetail]);

  // Back to categories handler
  const handleBackToCategories = useCallback(() => {
    setViewState('categories');
    setSelectedCategoryId(0);
    setSelectedCategoryName('');
    clearArticles();
    clearArticleDetail();
  }, [clearArticles, clearArticleDetail]);

  // Back to articles handler
  const handleBackToArticles = useCallback(() => {
    setViewState('articles');
    setSelectedArticleId('');
    clearArticleDetail();
  }, [clearArticleDetail]);

  // Text selection handler
  const handleTextSelect = useCallback((selectedText: string) => {
    setNewsText(selectedText);
  }, []);

  // Render left panel based on view state
  const renderLeftPanel = () => {
    // Show loading while data is being fetched
    if (dataLoading) {
      return (
        <div className="news-shadowing-section__loading">
          뉴스 데이터를 불러오는 중...
        </div>
      );
    }

    // Show error if data loading failed
    if (dataError) {
      return (
        <div className="news-shadowing-section__error">
          뉴스 데이터 로드 실패: {dataError}
        </div>
      );
    }

    switch (viewState) {
      case 'categories':
      case 'articles':
        return (
          <>
            <NewsCategorySelect
              categories={categories}
              onCategorySelect={handleCategorySelect}
              selectedCategoryId={selectedCategoryId}
              loading={categoriesLoading}
              error={categoriesError || undefined}
            />
            <NewsArticleList
              articles={articles}
              categoryName={selectedCategoryName}
              onArticleSelect={handleArticleSelect}
              onBackToCategories={handleBackToCategories}
              loading={articlesLoading}
              error={articlesError || undefined}
            />
          </>
        );

      case 'article':
        return articleDetail ? (
          <NewsArticleContent
            article={articleDetail}
            onBackToList={handleBackToArticles}
            onTextSelect={handleTextSelect}
            loading={articleDetailLoading}
            error={articleDetailError || undefined}
          />
        ) : (
          <div className="news-shadowing-section__loading">
            뉴스를 불러오는 중...
          </div>
        );

      default:
        return null;
    }
  };
  const leftRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (viewState === 'article' && leftRef.current && containerRef.current) {
      const parentWidth = leftRef.current.offsetWidth;
      containerRef.current.style.width = `${parentWidth}px`;
    } else if (containerRef.current){
      containerRef.current.style.width = `100%`;
    }
  }, [viewState]);

  return (
    <div className="news-shadowing-section">
      <div className="news-shadowing-section__content">
        <div className="news-shadowing-section__content__left" ref={leftRef}>
          <div className="news-shadowing-section__content__left__container" ref={containerRef}>
            {renderLeftPanel()}
          </div>
        </div>

        <div className="news-shadowing-section__content__right">
          <NewsDrag newsText={newsText} />
          <SubtitleEvalSection submitAnswer={submitAnswer} wordAnalysis={wordAnalysis} keywordId={newsText} isNewsEval />
        </div>
      </div>
    </div>
  );
};