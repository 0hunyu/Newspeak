import { useState } from 'react';
import MainLayout from '@/components/templates/MainLayout';
import WordbookSwiper from '@/components/organisms/WordbookSwiper';
import Text from '@/components/atoms/Text';
import HeaderMenu from './components/HeaderMenu';
import { useWordbookPage } from '@/hooks/business/useWordbookPage';
import type { MenuOption } from './components/HeaderMenu';
import styles from './WordbookPage.module.scss';

function WordbookPage() {
  const [selectedMenu, setSelectedMenu] = useState<MenuOption>('발음연습');

  const {
    currentIndex,
    words,
    isLoading,
    error,
    totalCount,
    handleIndexChange,
    handleFavoriteToggle,
    handleWordPronunciationSubmit,
    handleWordInputSubmit,
    handleMeaningInputSubmit,
  } = useWordbookPage();

  const handleMenuChange = (option: MenuOption) => {
    setSelectedMenu(option);
  };


  if (isLoading) {
    return (
      <MainLayout>
        <div className={styles.wordbookContainer}>
          <div className={styles.loadingContainer}>
            <div className={styles.loadingSpinner} />
            <Text size="lg">즐겨찾기한 단어를 불러오는 중...</Text>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <div className={styles.wordbookContainer}>
          <div className={styles.errorContainer}>
            <Text size="lg" color="error">
              단어를 불러오는데 실패했습니다.
            </Text>
            <Text size="base" color="secondary">
              {error.message}
            </Text>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (words.length === 0) {
    return (
      <MainLayout>
        <div className={styles.wordbookContainer}>
          <div className={styles.emptyContainer}>
            <Text size="lg">즐겨찾기한 단어가 없습니다.</Text>
            <Text size="base" color="secondary">
              학습 중에 단어를 즐겨찾기에 추가해보세요.
            </Text>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className={styles.wordbookContainer}>
        <header className={styles.header}>
          <HeaderMenu
            selectedOption={selectedMenu}
            onOptionChange={handleMenuChange}
          />
        </header>

        <main className={styles.body}>
          <WordbookSwiper
            words={words}
            learningMode={selectedMenu}
            totalCount={totalCount}
            initialIndex={currentIndex}
            onFavoriteToggle={handleFavoriteToggle}
            onWordPronunciationSubmit={handleWordPronunciationSubmit}
            onWordInputSubmit={handleWordInputSubmit}
            onMeaningInputSubmit={handleMeaningInputSubmit}
            onIndexChange={handleIndexChange}
          />
        </main>

        <footer className={styles.footer}>
          <div className={styles.indexIndicator}>
            <Text size="base" color="secondary">
              {currentIndex + 1} / {totalCount || words.length}
            </Text>
          </div>
        </footer>
      </div>
    </MainLayout>
  );
}

export default WordbookPage;