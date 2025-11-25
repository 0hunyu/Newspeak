import React from 'react';
import { NewsDragProps } from './NewsDrag.types';
import './NewsDrag.scss';
import TTSButton from '@/components/atoms/TTSButton';

export const NewsDrag: React.FC<NewsDragProps> = ({
  newsText,
  loading = false,
  error
}) => {

  const Loading = () => {
    return (
      <div className="news-drag__loading">
        Loading news text...
      </div>
    );
  }

  const Error = () => {
    return (
      <div className="news-drag__error">
        Error loading news text: {error}
      </div>
    );
  }

  const NoText = () => {
    return (
      <div className="news-drag__empty">
        텍스트를 마우스로 드래그하여 선택하면 발음 연습을 할 수 있습니다.
      </div>
    );
  }

  const textComponent = () => {
    if (!newsText) return null;

    return (
      <div className="news-drag__content">
        <div className="news-drag__text">
          {newsText}
          <TTSButton
            text={newsText}
            size="small"
            variant="icon"
            language="en-US"
            className="ttsBtn"
          />
        </div>
      </div>
    );
  };

  return (
    <div className="news-drag">
      <div className="news-drag__header">
        <h3>News Text</h3>
      </div>
      { loading ? <Loading />
        : error ? <Error />
        : !newsText ? <NoText />
        : textComponent()
      }
    </div>
  );
};