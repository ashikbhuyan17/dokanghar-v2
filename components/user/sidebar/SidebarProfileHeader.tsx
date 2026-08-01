'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { UserCookie } from '@/action/token';

type Props = {
  user: UserCookie | null;
  onNavigate?: () => void;
  className?: string;
};

function getInitials(user: UserCookie | null): string {
  if (!user) return 'U';
  const source = (user.name || user.email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

export default function SidebarProfileHeader({
  user,
  onNavigate,
  className,
}: Props) {
  const initials = getInitials(user);
  const imgUrl = user?.profile_image
    ? `${process.env.NEXT_PUBLIC_IMG_URL}/${user.profile_image}`
    : null;
  const contact = user?.phone || user?.email || null;

  return (
    <Link
      href="/user/account"
      onClick={onNavigate}
      aria-label={
        user?.name ? `View ${user.name}'s profile` : 'View your profile'
      }
      className={cn(
        'group/profile flex min-w-0 items-center gap-3 rounded-xl p-1.5 transition-colors',
        'hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-headerBg/40',
        className,
      )}
    >
      <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 text-base font-semibold text-headerBg ring-1 ring-emerald-200/70">
        {imgUrl ? (
          <Image
            src={imgUrl}
            alt=""
            width={64}
            height={64}
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
        <span
          aria-hidden
          title="Online"
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500"
        />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">
          {user?.name || 'Guest user'}
        </p>
        {contact ? (
          <p className="mt-0.5 truncate text-xs text-slate-500" translate="no">
            {contact}
          </p>
        ) : null}
      </div>
    </Link>
  );
}
