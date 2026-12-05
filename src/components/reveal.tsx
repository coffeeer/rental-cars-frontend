import React from 'react';

import { cn } from '@/lib/utils';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  delay?: number;
}

const Reveal = ({ delay = 0, className, style, ...props }: RevealProps) => (
  <div
    className={cn('reveal', className)}
    style={{ ...style, ['--reveal-delay' as string]: `${delay}ms` }}
    {...props}
  />
);

export default Reveal;
