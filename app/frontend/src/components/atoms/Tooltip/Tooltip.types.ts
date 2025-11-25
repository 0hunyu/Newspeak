import { ReactNode, ReactElement, MouseEvent } from 'react';

export interface TooltipProps {
  children: ReactElement;
  content: ReactNode;
  placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right';
  trigger?: 'hover' | 'click';
  disabled?: boolean;
  className?: string;
  offset?: number;
}

export interface ElementWithEventHandlers {
  props?: {
    onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
    onMouseLeave?: (event: MouseEvent<HTMLElement>) => void;
    onClick?: (event: MouseEvent<HTMLElement>) => void;
  };
}