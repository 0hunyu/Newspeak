import React from 'react';
import { NewsArticleListProps } from './NewsArticleList.types';
import style from './NewsArticleList.module.scss';

export const NewsArticleList: React.FC<NewsArticleListProps> = ({
  articles,
  categoryName,
  onArticleSelect,
  onBackToCategories,
  loading = false,
  error
}) => {

  if (loading) {
    return (
      <div className={style.news_article__list}>
        <div className={style.news_article_list__loading}>
          뉴스 목록을 불러오는 중...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={style.news_article__list}>
        <div className={style.news_article_list__error}>
          뉴스 로딩 오류: {error}
        </div>
      </div>
    );
  }

  return (
    <div className={style.news_article__list}>
      <div className={style.news_article__list__left}>
        {articles[1] &&
          <div
            key={articles[1].id}
            className={style.news_article__list__item__1}
            onClick={() => onArticleSelect(articles[1].id)}
          >
            <div className={style.news_article__list__item__1__image}>
              {articles[1].imageUrl && (
                <img src={articles[1].imageUrl} alt={articles[1].title} />
              )}
            </div>
            <div className={style.news_article__list__item__content}>
              <h3>{articles[1].title}</h3>
              {articles[1].body && (
                <p className={style.news_article__list__item__body}>{articles[1].body}</p>
              )}
            </div>
          </div>
        }
        {articles[2] &&
          <div
            key={articles[2].id}
            className={style.news_article__list__item__2}
            onClick={() => onArticleSelect(articles[2 ].id)}
          >
            <div className={style.news_article__list__item__content}>
              <h3>{articles[2].title}</h3>
              {articles[2].body && (
                <p className={style.news_article__list__item__body}>{articles[2].body}</p>
              )}
            </div>
            <div className={style.news_article__list__item__2__image}>
              {articles[2].imageUrl && (
                <img src={articles[2].imageUrl} alt={articles[2].title} />
              )}
            </div>
          </div>
        }
      </div>
      <div className={style.news_article__list__right}>
        {articles[0] &&
          <div
            key={articles[0].id}
            className={style.news_article__list__item__0}
            onClick={() => onArticleSelect(articles[0].id)}
          >
            <div className={style.news_article__list__item__0__image}>
              {articles[0].imageUrl && (
                <img src={articles[0].imageUrl} alt={articles[0].title} />
              )}
            </div>
            <div className={style.news_article__list__item__content}>
              <h3>{articles[0].title}</h3>
              {articles[0].body && (
                <p className={style.news_article__list__item__body}>{articles[0].body}</p>
              )}
            </div>
          </div>
        }
      </div>
    </div>
  );
};