'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

const START_EVENT = 'app:navigation-start';

export const startNavigationProgress = () => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(START_EVENT));
};

export default function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${pathname}?${searchParams.toString()}`;

  const [startedFrom, setStartedFrom] = useState<string | null>(null);
  const loading = startedFrom === currentUrl;
  const done = startedFrom !== null && !loading;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const url = new URL(anchor.href, window.location.href);
      const sameOrigin = url.origin === window.location.origin;
      const samePage = url.pathname === window.location.pathname && url.search === window.location.search;

      if (sameOrigin && !samePage) {
        const from = `${window.location.pathname}?${window.location.search.replace(/^\?/, '')}`;
        setStartedFrom(from);
        setTimeout(() => setStartedFrom((current) => (current === from ? null : current)), 10_000);
      }
    };

    const onProgrammatic = () => {
      const from = `${window.location.pathname}?${window.location.search.replace(/^\?/, '')}`;
      setStartedFrom(from);
      setTimeout(() => setStartedFrom((current) => (current === from ? null : current)), 10_000);
    };

    document.addEventListener('click', onClick, { capture: true });
    window.addEventListener(START_EVENT, onProgrammatic);
    return () => {
      document.removeEventListener('click', onClick, { capture: true });
      window.removeEventListener(START_EVENT, onProgrammatic);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden"
      style={{
        opacity: loading ? 1 : 0,
        transition: done ? 'opacity 300ms ease 200ms' : 'opacity 150ms',
      }}
      onTransitionEnd={(event) => {
        if (done && event.propertyName === 'opacity') setStartedFrom(null);
      }}
    >
      <div
        className="h-full bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.7)]"
        style={{
          width: loading ? '80%' : done ? '100%' : '0%',
          transition: loading ? 'width 8s cubic-bezier(0.1, 0.7, 0.2, 1)' : done ? 'width 200ms ease-out' : 'none',
        }}
      />
    </div>
  );
}
