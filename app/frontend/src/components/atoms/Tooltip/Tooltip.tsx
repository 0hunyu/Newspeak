import { useState, useRef, useEffect, useCallback, cloneElement, isValidElement, HTMLAttributes, MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import Card from '@/components/atoms/Card';
import { TooltipProps, ElementWithEventHandlers } from './Tooltip.types';
import styles from './Tooltip.module.scss';

function Tooltip({
  children,
  content,
  placement = 'auto',
  trigger = 'hover',
  disabled = false,
  className = '',
  offset = 10
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [actualPlacement, setActualPlacement] = useState<'top' | 'bottom'>('top');
  const tooltipRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const calculatePosition = useCallback((triggerElement: HTMLElement) => {
    const rect = triggerElement.getBoundingClientRect();
    const tooltipHeight = tooltipRef.current?.offsetHeight || 120;
    
    let finalPlacement: 'top' | 'bottom' = 'top';
    const left = rect.left + rect.width / 2;

    if (placement === 'auto') {
      const spaceAbove = rect.top;
      finalPlacement = spaceAbove >= tooltipHeight + offset ? 'top' : 'bottom';
    } else if (placement === 'top') {
      finalPlacement = 'top';
    } else if (placement === 'bottom') {
      finalPlacement = 'bottom';
    }

    const top = finalPlacement === 'top' 
      ? rect.top - tooltipHeight - offset
      : rect.bottom + offset;

    setActualPlacement(finalPlacement);
    setPosition({ top, left });
  }, [placement, offset]);

  // 툴팁이 렌더링된 후 위치 재계산
  useEffect(() => {
    if (isVisible && triggerRef.current && tooltipRef.current) {
      // 약간의 지연 후 실제 높이로 재계산
      const timer = setTimeout(() => {
        calculatePosition(triggerRef.current!);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isVisible, calculatePosition]);

  const handleMouseEnter = (event: MouseEvent<HTMLElement>) => {
    if (disabled || trigger !== 'hover') return;
    
    triggerRef.current = event.currentTarget;
    setIsVisible(true);
    calculatePosition(event.currentTarget);
    
    // 원래 이벤트 핸들러 호출
    if (isValidElement(children)) {
      const elementProps = children.props as ElementWithEventHandlers['props'];
      const originalOnMouseEnter = elementProps?.onMouseEnter;
      if (originalOnMouseEnter) {
        originalOnMouseEnter(event);
      }
    }
  };

  const handleMouseLeave = (event: MouseEvent<HTMLElement>) => {
    if (disabled || trigger !== 'hover') return;
    
    setIsVisible(false);
    
    if (isValidElement(children)) {
      const elementProps = children.props as ElementWithEventHandlers['props'];
      const originalOnMouseLeave = elementProps?.onMouseLeave;
      if (originalOnMouseLeave) {
        originalOnMouseLeave(event);
      }
    }
  };

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isValidElement(children)) {
      const elementProps = children.props as ElementWithEventHandlers['props'];
      const originalOnClick = elementProps?.onClick;
      if (originalOnClick) {
        originalOnClick(event);
      }
    }
    
    if (!disabled && trigger === 'click') {
      setIsVisible(!isVisible);
      if (!isVisible) {
        calculatePosition(event.currentTarget);
      }
    }
  };

  const clonedChildren = cloneElement(children, {
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onClick: handleClick,
  } as Partial<HTMLAttributes<HTMLElement>>);

  return (
    <>
      {clonedChildren}
      {isVisible && !disabled && createPortal(
        <div
          ref={tooltipRef}
          style={{
            position: 'fixed',
            top: `${position.top}px`,
            left: `${position.left}px`,
            transform: 'translateX(-50%)',
            zIndex: 999999,
            pointerEvents: 'none'
          }}
        >
          <Card 
            variant="glass" 
            className={`${styles.tooltip} ${styles[actualPlacement]} ${className}`}
          >
            {content}
          </Card>
        </div>,
        document.body
      )}
    </>
  );
}

export default Tooltip;