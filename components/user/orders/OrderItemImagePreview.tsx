'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog';

type Props = {
  src: string;
  alt: string;
};

export default function OrderItemImagePreview({ src, alt }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md border border-slate-100 bg-slate-50 transition hover:border-primary/30 hover:ring-2 hover:ring-primary/15"
        aria-label={`Preview ${alt}`}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="64px"
          className="object-contain p-1"
        />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md border-slate-200 p-4 sm:max-w-lg">
          <DialogTitle className="line-clamp-2 pr-8 text-sm font-semibold text-slate-900">
            {alt}
          </DialogTitle>
          <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-lg bg-slate-50">
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 512px) 100vw, 512px"
              className="object-contain p-4"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
