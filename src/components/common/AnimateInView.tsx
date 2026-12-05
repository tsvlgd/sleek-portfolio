import { cn } from '@/lib/utils';
import { CSSProperties, ReactNode } from 'react';

type AnimateInViewProps = {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
  style?: CSSProperties;
};

/**
 * Marks an element for the scroll reveal. It renders plain, fully visible
 * markup: the reveal itself is run by `SmoothScroll` with GSAP ScrollTrigger,
 * after first paint, and only for elements that start below the fold.
 *
 * Without JS, with reduced motion, or before the motion code has loaded,
 * everything is simply visible. The motion is additive and can never leave
 * content hidden.
 */
export function AnimateInView({
  children,
  className,
  as: Tag = 'div',
  style,
}: AnimateInViewProps) {
  return (
    <Tag data-reveal="" style={style} className={cn(className)}>
      {children}
    </Tag>
  );
}
