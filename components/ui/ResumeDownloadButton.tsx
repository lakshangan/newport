'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, FileText } from 'lucide-react';

type DownloadState = 'idle' | 'downloading' | 'done';

interface ResumeDownloadButtonProps {
  variant?: 'navbar' | 'card' | 'mobile';
  className?: string;
}

const SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 24,
  mass: 0.75,
};

export const ResumeDownloadButton: React.FC<ResumeDownloadButtonProps> = ({
  variant = 'card',
  className = '',
}) => {
  const [state, setState] = useState<DownloadState>('idle');
  const [hovered, setHovered] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleDownload = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (state === 'downloading') return;

    // Trigger real file download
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
    const t1 = window.setTimeout(() => setState('done'), 620);
    const t2 = window.setTimeout(() => setState('idle'), 2800);
    timersRef.current.push(t1, t2);
  };

  const isNavbar = variant === 'navbar';
  const isMobile = variant === 'mobile';

  const sizeClasses = isNavbar
    ? 'px-3.5 py-1.5 text-[11px] font-mono tracking-wider rounded-full'
    : isMobile
    ? 'flex-1 py-2.5 px-4 text-xs font-medium tracking-tight rounded-full justify-center'
    : 'px-5 py-3 text-xs sm:text-sm font-mono tracking-wider rounded-full';

  const stateBorder =
    state === 'done'
      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200 shadow-[0_0_24px_-6px_rgba(52,211,153,0.45)]'
      : state === 'downloading'
      ? 'border-[#FFA266]/60 bg-[#E06D43]/15 text-[#F2EFE9]'
      : isNavbar
      ? 'border-white/15 bg-white/[0.04] hover:border-[#E06D43]/55 hover:bg-white/[0.08] text-[#E8E5DF]'
      : 'border-white/20 bg-white/[0.07] hover:border-[#FFA266]/65 hover:bg-white/[0.12] text-white shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md';

  return (
    <motion.button
      type="button"
      onClick={handleDownload}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.04, y: -1 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRING}
      aria-label="Download Lakshan Ganesan Resume PDF"
      data-cursor="RESUME"
      className={`group relative inline-flex items-center gap-2 overflow-hidden border transition-colors duration-300 select-none cursor-pointer ${sizeClasses} ${stateBorder} ${className}`}
    >
      {/* Hover shimmer sweep */}
      <motion.span
        aria-hidden="true"
        initial={false}
        animate={
          hovered && state === 'idle'
            ? { x: ['-120%', '140%'], opacity: [0, 0.35, 0] }
            : { x: '-120%', opacity: 0 }
        }
        transition={{ duration: 0.75, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#FFA266]/35 to-transparent"
      />

      {/* Downloading progress fill */}
      <AnimatePresence>
        {state === 'downloading' && (
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0, opacity: 0.9 }}
            animate={{ scaleX: 1, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#E06D43]/35 via-[#FFA266]/30 to-[#E06D43]/40"
          />
        )}
      </AnimatePresence>

      {/* Animated Icon */}
      <span className="relative z-10 flex items-center justify-center w-4 h-4">
        <AnimatePresence mode="wait" initial={false}>
          {state === 'done' ? (
            <motion.span
              key="done-icon"
              initial={{ scale: 0.4, rotate: -25, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={SPRING}
              className="flex items-center justify-center text-emerald-300"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.6]" />
            </motion.span>
          ) : state === 'downloading' ? (
            <motion.span
              key="dl-icon"
              initial={{ y: -4, opacity: 0 }}
              animate={{ y: [0, 3, 0], opacity: 1 }}
              exit={{ y: 4, opacity: 0 }}
              transition={{ duration: 0.45, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center justify-center text-[#FFA266]"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 4v11" />
                <path d="m7 11 5 5 5-5" />
                <path d="M5 20h14" />
              </svg>
            </motion.span>
          ) : (
            <motion.span
              key="idle-icon"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={hovered ? { y: [0, 2, 0], scale: 1, opacity: 1 } : { y: 0, scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex items-center justify-center text-[#FFA266]"
            >
              {isNavbar ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v11" />
                  <path d="m7 11 5 5 5-5" />
                  <path d="M5 20h14" />
                </svg>
              ) : (
                <FileText className="w-3.5 h-3.5" />
              )}
            </motion.span>
          )}
        </AnimatePresence>
      </span>

      {/* Morphing Label */}
      <span className="relative z-10 whitespace-nowrap font-semibold">
        <AnimatePresence mode="wait" initial={false}>
          {state === 'done' ? (
            <motion.span
              key="done-text"
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {isNavbar ? 'SAVED' : 'Resume Downloaded'}
            </motion.span>
          ) : state === 'downloading' ? (
            <motion.span
              key="dl-text"
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {isNavbar ? 'SAVING…' : 'Downloading…'}
            </motion.span>
          ) : (
            <motion.span
              key="idle-text"
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -6, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {isNavbar ? 'RESUME' : isMobile ? 'Resume' : 'Download Resume'}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
    </motion.button>
  );
};

export default ResumeDownloadButton;
