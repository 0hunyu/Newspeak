import Header from '@components/pages/HomePage/components/Header';
import TTSSettingsButton from '@components/organisms/TTSSettingsButton';
import { MainLayoutProps } from './MainLayout.types';
import styles from './MainLayout.module.scss';

function MainLayout({ children, headerType = 'default' }: MainLayoutProps) {
  return (
    <div className={styles.layout}>
      {headerType === 'default' && <Header />}
      <main className={styles.main}>
        {children}
      </main>
      <TTSSettingsButton />
    </div>
  );
}

export default MainLayout;