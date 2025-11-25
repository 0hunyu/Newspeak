import { motion } from 'framer-motion';
import Tooltip from '@/components/atoms/Tooltip';
import Text from '@/components/atoms/Text';
import { HeaderMenuProps, MenuOption } from './HeaderMenu.types';
import styles from './HeaderMenu.module.scss';

const MENU_OPTIONS: MenuOption[] = ['발음연습', '단어 학습', '뜻 학습'];

const TOOLTIP_MESSAGES: Record<MenuOption, string> = {
  '발음연습': '발음을 연습해보세요.',
  '단어 학습': '영단어를 맞춰보세요.',
  '뜻 학습': '어떤 뜻인지 맞춰보세요.'
};

function HeaderMenu({
  selectedOption,
  onOptionChange,
  className
}: HeaderMenuProps) {
  const selectedIndex = MENU_OPTIONS.indexOf(selectedOption);

  return (
    <div className={`${styles.headerMenu} ${className || ''}`}>
      <motion.div
        className={styles.activeBackground}
        initial={false}
        animate={{
          x: `${selectedIndex * 100}%`,
        }}
        transition={{
          type: "spring",
          stiffness: 500,
          damping: 30
        }}
      />

      {MENU_OPTIONS.map((option) => (
        <Tooltip
          key={option}
          content={
            <Text size="sm" color="secondary">
              {TOOLTIP_MESSAGES[option]}
            </Text>
          }
          placement="bottom"
        >
          <button
            className={`${styles.menuButton} ${selectedOption === option ? styles.active : ''}`}
            onClick={() => onOptionChange(option)}
            type="button"
          >
            {option}
          </button>
        </Tooltip>
      ))}
    </div>
  );
}

export default HeaderMenu;