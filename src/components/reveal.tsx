import React from 'react';

import { cn } from '@/lib/utils';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Delay (ms) so items appear one after another */
  delay?: number;
}

/**
 * Fade-up on scroll in pure CSS (scroll-driven animation): server-rendered content shows immediately,
 * and browsers without support simply get no effect.
 */
const Reveal = ({ delay = 0, className, style, ...props }: RevealProps) => (
  <div
    className={cn('reveal', className)}
    style={{ ...style, ['--reveal-delay' as string]: `${delay}ms` }}
    {...props}
  />
);

export default Reveal;
