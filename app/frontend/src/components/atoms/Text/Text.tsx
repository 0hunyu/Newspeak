import { TextProps } from './Text.types';
import styles from './Text.module.scss';

function Text({ 
  children, 
  as: Component = 'p',
  size = 'base',
  weight = 'regular',
  color = 'primary',
  align = 'left',
  className = ''
}: TextProps) {
  const classNames = [
    styles.text,
    styles[`size-${size}`],
    styles[`weight-${weight}`],
    styles[`color-${color}`],
    styles[`align-${align}`],
    className
  ].filter(Boolean).join(' ');

  return (
    <Component className={classNames}>
      {children}
    </Component>
  );
}

export default Text;