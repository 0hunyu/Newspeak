import React, { useCallback, useEffect, useState } from 'react';
import { NewsArticleContentProps } from './NewsArticleContent.types';
import style from './NewsArticleContent.module.scss';

export const NewsArticleContent: React.FC<NewsArticleContentProps> = ({
  article,
  onBackToList,
  onTextSelect,
  loading = false,
  error
}) => {

  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      const selectedText = selection.toString().trim();
      onTextSelect(selectedText);
    }
  }, [onTextSelect]);

  useEffect(()=>{
    setTimeout(() => {
      setIsDelay(true)
    }, 500);
  },[]);

  const [isDelay, setIsDelay] = useState<boolean>(false);

  if (loading) {
    return (
      <div className={style.news_article_content}>
        <div className={style.news_article_content__header}>
          <button
            className={style.news_article_content__back_btn}
            onClick={onBackToList}
          >
            ← 목록으로 돌아가기
          </button>
        </div>
        <div className={style.news_article_content__loading}>
          뉴스 본문을 불러오는 중...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={style.news_article_content}>
        <div className={style.news_article_content__header}>
          <button
            className={style.news_article_content__back_btn}
            onClick={onBackToList}
          >
            ← 목록으로 돌아가기
          </button>
        </div>
        <div className={style.news_article_content__error}>
          뉴스 로딩 오류: {error}
        </div>
      </div>
    );
  }

  return (
    <>
    {isDelay&&
    <div className={style.news_article_content}>
      <div className={style.news_article_content__header}>
        <button
          className={style.news_article_content__header__back_btn}
          onClick={onBackToList}
        >
          ← 목록으로 돌아가기
        </button>
        <div className={style.news_article_content__header__meta}>
          <time className={style.news_article_content__header__meta__date}>
            {new Date(article.publishedAt ?? new Date(new Date().setDate(new Date().getDate() - 1))).toLocaleDateString('ko-KR', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </time>
        </div>
      </div>

      <article className={style.news_article_content__article}>
        <header className={style.news_article_content__article__header}>
          <h2 className={style.news_article_content__article__header__title}>{article.title}</h2>
        </header>

        {article.imageUrl && (
          <div className={style.news_article_content__article__image}>
            <img src={article.imageUrl} alt={article.title} />
          </div>
        )}

        <div
          className={style.news_article_content__article__body}
          onMouseUp={handleTextSelection}
          onTouchEnd={handleTextSelection}
        >
          {article.content.split('\n').map((paragraph, index) => (
            <p key={index} className={style.news_article_content__article__paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
    }
    </>
  );
};