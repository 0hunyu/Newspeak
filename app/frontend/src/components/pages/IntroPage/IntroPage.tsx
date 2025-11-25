import { YouTubePlayerView } from '@/components/molecules/YouTubePlayer/YouTubePlayerView';
import Header from '@/components/pages/HomePage/components/Header';
import styles from './IntroPage.module.scss';

function IntroPage() {
  const videoId = 'x3AiO9iEzJ0';

  return (
    <div className={styles.container}>
      <Header />
      <main className={styles.content}>
        <div className={styles.videoContainer}>
          <YouTubePlayerView
            videoId={videoId}
            height="100%"
            width="100%"
          />
        </div>
      </main>
    </div>
  );
}

export default IntroPage;