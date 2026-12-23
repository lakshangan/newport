'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import type { Win } from '@/lib/wins';

/** A native modal dialog: Escape, focus trapping and returning focus come from the browser. */
export const PhotoLightbox: React.FC<{ win: Win | null; onClose: () => void }> = ({ win, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (win) ref.current?.showModal();
  }, [win]);

  if (!win?.photo) return null;
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="lightbox-title"
      className="m-auto w-[calc(100%-32px)] max-w-sm overflow-hidden rounded-3xl border border-white/[0.15] bg-[#0E0E12] p-0 text-white shadow-2xl backdrop:bg-black/90"
    >
      <button
        type="button"
        onClick={() => ref.current?.close()}
        className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-3 text-white"
        aria-label="Close photo"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
      <div className="relative aspect-[4/3] w-full bg-black">
        <Image src={win.photo.src} alt={win.photo.alt} fill sizes="384px" className="object-contain" />
      </div>
      <div className="space-y-1 p-4">
        <h3 id="lightbox-title" className="text-base font-bold leading-tight">{win.title}</h3>
        <p className="text-sm text-white/75">{win.detail}</p>
      </div>
    </dialog>
  );
};
