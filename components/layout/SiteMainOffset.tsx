'use client';

import { useEffect, type ReactNode } from 'react';

const HEADER_ID = 'site-header';

function syncHeaderOffset() {
  const el = document.getElementById(HEADER_ID);
  const height = el?.offsetHeight ?? 0;
  if (height > 0) {
    document.documentElement.style.setProperty(
      '--site-header-height',
      `${height}px`,
    );
  }
}

export default function SiteMainOffset({ children }: { children: ReactNode }) {
  useEffect(() => {
    syncHeaderOffset();

    const el = document.getElementById(HEADER_ID);
    const ro =
      el && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => syncHeaderOffset())
        : null;
    ro?.observe(el!);

    window.addEventListener('resize', syncHeaderOffset);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncHeaderOffset);
    };
  }, []);

  return (
    <div
      className="pb-16 lg:pb-0"
      style={{ paddingTop: 'var(--site-header-height, 3.5rem)' }}
    >
      {children}
    </div>
  );
}
