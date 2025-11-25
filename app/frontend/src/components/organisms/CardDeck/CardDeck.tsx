import React, { useEffect, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Navigation } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { CardDeckProps } from './CardDeck.types';

import 'swiper/css';
import 'swiper/css/effect-coverflow';
import 'swiper/css/navigation';
import styles from './CardDeck.module.scss';

function CardDeck<T>({
  items,
  renderCard,
  initialIndex = 0,
  onIndexChange,
  emptyMessage = '표시할 항목이 없습니다.',
  className
}: CardDeckProps<T>) {
  const swiperRef = useRef<SwiperType>(null);
  const [isMobile, setIsMobile] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(initialIndex);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    if (swiperRef.current && swiperRef.current.activeIndex !== initialIndex) {
      swiperRef.current.slideTo(initialIndex);
    }
  }, [initialIndex]);

  if (items.length === 0) {
    return (
      <div className={`${styles.deckContainer} ${className || ''}`}>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`${styles.deckContainer} ${className || ''}`}>
      <Swiper
        modules={[EffectCoverflow, Navigation]}
        effect="coverflow"
        direction={isMobile ? 'vertical' : 'horizontal'}
        grabCursor={true}
        centeredSlides={true}
        slidesPerView={3}
        coverflowEffect={{
          rotate: 15,
          stretch: 0,
          depth: 100,
          modifier: 1,
          slideShadows: false,
        }}
        navigation={!isMobile}
        initialSlide={initialIndex}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={(swiper) => {
          const newIndex = swiper.activeIndex;
          setActiveIndex(newIndex);
          onIndexChange?.(newIndex);
        }}
        className={styles.swiper}
      >
        {items.map((item, index) => {
          const isCurrentCard = activeIndex === index;
          return (
            <SwiperSlide key={index} className={styles.swiperSlide}>
              <div className={`${styles.card} ${!isCurrentCard ? styles.cardInactive : ''}`}>
                {renderCard(item, index, isCurrentCard)}
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

export default CardDeck;