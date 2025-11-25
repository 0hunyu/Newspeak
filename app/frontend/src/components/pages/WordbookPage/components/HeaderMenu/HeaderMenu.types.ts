export type MenuOption = '발음연습' | '단어 학습' | '뜻 학습';

export interface HeaderMenuProps {
  selectedOption: MenuOption;
  onOptionChange: (option: MenuOption) => void;
  className?: string;
}