import React from 'react';
import { NewsShadowingSection } from '@components/organisms/NewsShadowing/NewsShadowingSection';
import MainLayout from '@components/templates/MainLayout';
import styles from './NewsShadowingPage.module.scss';
import { Shortcut } from '@/components/molecules/NewsShadowing/Shortcut';
import { useDevice } from '@/hooks/useDevice';

export const NewsShadowingPage: React.FC = () => {
  const device = useDevice();

  return (
    <MainLayout>
      <div className={styles.container}>
        {device == 'desktop' &&
          <Shortcut />
        }
        <NewsShadowingSection />
      </div>
    </MainLayout>
  );
};