'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import type { UserCookie } from '@/action/token';
import SidebarContent from './SidebarContent';
import SidebarProfileHeader from './SidebarProfileHeader';
import { cn } from '@/lib/utils';

type Props = {
  user: UserCookie;
  className?: string;
};

export default function UserDashboardMobileNav({ user, className }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isPartner = user.isPartner ?? false;

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const handleNavigate = useCallback(() => {
    setOpen(false);
  }, []);

  if (!pathname.startsWith('/user')) {
    return null;
  }

  return (
    <div className="md:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open account menu"
          className={cn(
            'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/30 bg-primary text-white transition hover:border-white/50 hover:bg-primary/90 sm:h-10 sm:w-10',
            className,
          )}
        >
          <Menu className="h-4 w-4" aria-hidden />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-[88vw] max-w-[20rem] gap-0 border-l border-slate-200 bg-white p-0 sm:max-w-[20rem]"
        aria-label="User dashboard navigation"
      >
        <SheetHeader className="border-b border-slate-100 px-4 py-3 pr-12 text-left">
          <SheetTitle className="sr-only">Your account</SheetTitle>
          <SidebarProfileHeader user={user} onNavigate={handleNavigate} />
        </SheetHeader>
        <div className="h-[calc(100dvh-5rem)]">
          <SidebarContent isPartner={isPartner} onNavigate={handleNavigate} />
        </div>
      </SheetContent>
      </Sheet>
    </div>
  );
}
