import { useTransform } from 'framer-motion';
import CategoryCard from '../CategoryCard';
import { CategoryCardGridProps, FanPosition, TransformParams, CardTransforms } from './CategoryCardGrid.types';
import styles from './CategoryCardGrid.module.scss';

function CategoryCardGrid({ categories, deckProgress, isInView }: CategoryCardGridProps) {
  const getFanPositions = (count: number, radius: number, angleRange: number): FanPosition[] => {
    const positions: FanPosition[] = [];
    const startAngle = -angleRange / 2;
    const angleStep = angleRange / (count - 1);

    for (let i = 0; i < count; i++) {
      const angle = startAngle + angleStep * i;
      const rad = (angle * Math.PI) / 180;

      positions.push({
        x: radius * Math.sin(rad),
        y: -radius * Math.cos(rad) + radius + 50,
        rotate: angle,
      });
    }

    return positions;
  };

  const finalPositions = getFanPositions(6, 350, 70);

  // Pre-calculate all transform parameters
  const cardWidth = 300;
  const cardHeight = 340;

  const transformParams: TransformParams[] = finalPositions.map((position) => {
    const fanCenterX = position.x;
    const fanCenterY = position.y;
    const actualCardX = fanCenterX - cardWidth / 2;
    const actualCardY = fanCenterY - cardHeight;

    return {
      startX: -cardWidth / 2,
      endX: actualCardX,
      startY: -20,
      endY: actualCardY + 250,
      rotate: position.rotate
    };
  });

  // Create individual transforms for each card
  const deckX0 = useTransform(deckProgress, [0, 1], [transformParams[0].startX, transformParams[0].endX]);
  const deckY0 = useTransform(deckProgress, [0, 1], [transformParams[0].startY, transformParams[0].endY]);
  const deckRotate0 = useTransform(deckProgress, [0, 1], [0, transformParams[0].rotate]);

  const deckX1 = useTransform(deckProgress, [0, 1], [transformParams[1].startX, transformParams[1].endX]);
  const deckY1 = useTransform(deckProgress, [0, 1], [transformParams[1].startY, transformParams[1].endY]);
  const deckRotate1 = useTransform(deckProgress, [0, 1], [0, transformParams[1].rotate]);

  const deckX2 = useTransform(deckProgress, [0, 1], [transformParams[2].startX, transformParams[2].endX]);
  const deckY2 = useTransform(deckProgress, [0, 1], [transformParams[2].startY, transformParams[2].endY]);
  const deckRotate2 = useTransform(deckProgress, [0, 1], [0, transformParams[2].rotate]);

  const deckX3 = useTransform(deckProgress, [0, 1], [transformParams[3].startX, transformParams[3].endX]);
  const deckY3 = useTransform(deckProgress, [0, 1], [transformParams[3].startY, transformParams[3].endY]);
  const deckRotate3 = useTransform(deckProgress, [0, 1], [0, transformParams[3].rotate]);

  const deckX4 = useTransform(deckProgress, [0, 1], [transformParams[4].startX, transformParams[4].endX]);
  const deckY4 = useTransform(deckProgress, [0, 1], [transformParams[4].startY, transformParams[4].endY]);
  const deckRotate4 = useTransform(deckProgress, [0, 1], [0, transformParams[4].rotate]);

  const deckX5 = useTransform(deckProgress, [0, 1], [transformParams[5].startX, transformParams[5].endX]);
  const deckY5 = useTransform(deckProgress, [0, 1], [transformParams[5].startY, transformParams[5].endY]);
  const deckRotate5 = useTransform(deckProgress, [0, 1], [0, transformParams[5].rotate]);

  const cardTransforms: CardTransforms[] = [
    { deckX: deckX0, deckY: deckY0, deckRotate: deckRotate0 },
    { deckX: deckX1, deckY: deckY1, deckRotate: deckRotate1 },
    { deckX: deckX2, deckY: deckY2, deckRotate: deckRotate2 },
    { deckX: deckX3, deckY: deckY3, deckRotate: deckRotate3 },
    { deckX: deckX4, deckY: deckY4, deckRotate: deckRotate4 },
    { deckX: deckX5, deckY: deckY5, deckRotate: deckRotate5 },
  ];

  return (
    <div className={styles.floatingCategoriesContainer}>
      {categories.map((category, index) => (
        <CategoryCard
          key={category.name}
          category={category}
          index={index}
          transforms={cardTransforms[index]}
          finalPosition={finalPositions[index]}
          isInView={isInView}
          totalCards={categories.length}
        />
      ))}
    </div>
  );
}

export default CategoryCardGrid;