import React from 'react';
import { NewsCategorySelectProps } from './NewsCategorySelect.types';
import style from './NewsCategorySelect.module.scss';

export const NewsCategorySelect: React.FC<NewsCategorySelectProps> = ({
  categories,
  onCategorySelect,
  selectedCategoryId,
  loading = false,
  error
}) => {

  if (loading) {
    return (
      <div className={style.news_category_select}>
        <div className={style.news_category_select__loading}>
          카테고리를 불러오는 중...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={style.news_category_select}>
        <div className={style.news_category_select__error}>
          카테고리 로딩 오류: {error}
        </div>
      </div>
    );
  }

  return (
    <div className={style.news_category_select}>
      <div className={style.news_category_select__header}>
        <h2>SpeakingNews</h2>
      </div>

      <div className={style.news_category_select__list}>
        {categories.map((category) => (
          <div
            key={category.id}
            className={`${style.news_category_select__list__item} ${selectedCategoryId === category.id && style.active}`}
            onClick={() => onCategorySelect(category.id)}
          >
            <h3>{category.name}</h3>
          </div>
        ))}
      </div>
    </div>
  );
};