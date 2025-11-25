import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Header from '@components/pages/HomePage/components/Header';
import HeroSection from './components/HeroSection/HeroSection';
import ProblemSection from './components/ProblemSection/ProblemSection';
import SolutionSection from './components/SolutionSection/SolutionSection';
import CategorySection from './components/CategorySection/CategorySection';
import LearningSection from './components/LearningSection/LearningSection';
import CTASection from './components/CTASection/CTASection';
import styles from './HomePage.module.scss';

function HomePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    offset: ["start start", "end end"]
  });

  // Spring animation for smooth scrolling
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 1000,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div ref={containerRef} className={styles.fullPageContainer}>
      <Header />
      <div className={styles.container}>
        {/* Scroll Progress Indicator */}
        <motion.div
          className={styles.scrollProgress}
          style={{ scaleY: smoothProgress }}
        />

        {/* Section Components */}
        <HeroSection scrollProgress={smoothProgress} />
        <ProblemSection scrollProgress={smoothProgress} />
        <SolutionSection scrollProgress={smoothProgress} />
        <CategorySection scrollProgress={smoothProgress} />
        <LearningSection scrollProgress={smoothProgress} />
        <CTASection />
      </div>
    </div>
  );
}

export default HomePage;