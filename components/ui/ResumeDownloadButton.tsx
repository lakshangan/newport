'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Download } from 'lucide-react';

type DownloadState = 'idle' | 'downloading' | 'done';

interface ResumeDownloadButtonProps {
  variant?: 'hero' | 'card' | 'mobile';
  className?: string;
}

export const ResumeDownloadButton: React.FC<ResumeDownloadButtonProps> = ({
  variant = 'card',
  className = '',
}) => {
  const [state, setState] = useState<DownloadState>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (state === 'downloading') return;

    const link = document.createElement('a');
    link.href = '/Lakshan_Resume.pdf';
    link.download = 'Lakshan_Resume.pdf';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setState('downloading');
    const t1 = window.setTimeout(() => setState('done'), 550);
    const t2 = window.setTimeout(() => setState('idle'), 2800);
    timersRef.current.push(t1, t2);
  };

  const isHero = variant === 'hero';
  const isMobile = variant === 'mobile';

  const sizeClasses = isHero
    ? 'h-11 px-5 text-[13.5px] tracking-tight rounded-full'
    : isMobile
    ? 'flex-1 py-2.5 px-4 text-xs font-medium tracking-tight rounded-full justify-center'
    : 'px-5 py-3 text-xs sm:text-sm font-mono tracking-wider rounded-full';

  const stateClasses = isHero
    ? 'border-transparent bg-[#ECE8E1] text-[#141312] hover:bg-[#E06D43]'
    : state === 'done'
      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
      : state === 'downloading'
      ? 'border-[#FFA266]/65 bg-[#E06D43]/15 text-[#F2EFE9]'
      : 'border-white/20 bg-white/[0.06] hover:border-[#FFA266]/65 hover:bg-white/[0.12] text-[#F2EFE9]';

  const label =
    state === 'done'
      ? 'Resume Downloaded'
      : state === 'downloading'
      ? 'Downloading…'
      : isMobile
      ? 'Resume'
      : 'Download Resume';

  return (
    <motion.button
      type="button"
      onClick={handleDownload}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      aria-label="Download Lakshan Ganesan Resume PDF"
      data-cursor="RESUME"
      className={`group relative inline-flex items-center gap-2 overflow-hidden border transition-colors duration-300 select-none cursor-pointer backdrop-blur-md ${sizeClasses} ${stateClasses} ${className}`}
    >
      {/* Smooth single-pass progress fill during download */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 origin-left bg-gradient-to-r from-[#E06D43]/35 to-[#FFA266]/30 transition-transform duration-500 ease-out ${
          state === 'downloading' ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
        }`}
      />

      {/* Steady Icon with smooth CSS hover slide (zero flicker) */}
      <span className="relative z-10 flex items-center justify-center w-3.5 h-3.5 shrink-0">
        {state === 'done' ? (
          <Check className="w-3.5 h-3.5 stroke-[2.5] transition-transform duration-300 scale-100" />
        ) : (
          <Download
            className={`w-3.5 h-3.5 ${isHero ? '' : 'text-[#FFA266]'} transition-transform duration-300 ${
              state === 'downloading'
                ? 'translate-y-0.5'
                : 'group-hover:translate-y-0.5'
            }`}
          />
        )}
      </span>

      {/* Steady Label */}
      <span className="relative z-10 whitespace-nowrap font-semibold transition-opacity duration-200">
        {label}
      </span>
    </motion.button>
  );
};

export default ResumeDownloadButton;
