import React from 'react';
import { YouTubeLearningSection } from '../../organisms/YouTubePlayer/YouTubeLearningSection';
import MainLayout from '@/components/templates/MainLayout';
import styles from './YouTubeLearningPage.module.scss';
import { Shortcut } from '@/components/molecules/NewsShadowing/Shortcut';
import { useDevice } from '@/hooks/useDevice';

export const YouTubeLearningPage: React.FC = () => {


  const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY;
  const device = useDevice();

  return (
    <MainLayout>
      <div className={styles.container}>
        {device == 'desktop' &&
          <Shortcut />
        }
        <YouTubeLearningSection apiKey={YOUTUBE_API_KEY} />
      </div>
    </MainLayout>
  );
};