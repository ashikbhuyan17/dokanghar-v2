'use client';

import type { UserCookie } from '@/action/token';
import SidebarContent from './SidebarContent';
import SidebarProfileHeader from './SidebarProfileHeader';

type Props = {
  user: UserCookie | null;
  isPartner?: boolean;
};

/**
 * User dashboard sidebar — desktop / tablet (md+) only.
 * Mobile navigation lives in the site header (3-dot menu).
 */
export default function UserSidebar({ user, isPartner = false }: Props) {
  return (
    <aside
      aria-label="User dashboard navigation"
      className="hidden w-72 shrink-0 self-start overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-12px_rgba(15,23,42,0.12)] md:sticky md:top-[5.75rem] md:z-20 md:flex md:h-[calc(100dvh-7rem)] md:flex-col lg:top-[7.5rem] lg:h-[calc(100dvh-9rem)]"
    >
      <div className="flex shrink-0 items-center gap-2 border-b border-slate-100 px-3 py-3">
        <SidebarProfileHeader user={user} className="min-w-0 flex-1" />
      </div>

      <div className="min-h-0 flex-1">
        <SidebarContent isPartner={isPartner} />
      </div>
    </aside>
  );
}
