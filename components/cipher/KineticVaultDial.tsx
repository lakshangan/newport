'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, ShieldAlert } from 'lucide-react';

interface KineticVaultDialProps {
  status: 'idle' | 'decrypting' | 'scrambling' | 'success' | 'error';
  isTyping: boolean;
  onClick?: () => void;
}

/**
 * Pure CSS/HTML precision-machined Vault Dial asset that reacts in real time
 * to passphrase typing, verification, errors, and successful decryption.
 */
export const KineticVaultDial: React.FC<KineticVaultDialProps> = ({
  status,
  isTyping,
  onClick,
}) => {
  const isUnlocked = status === 'success';
  const isError = status === 'error';
  const isBusy = status === 'decrypting' || status === 'scrambling';

  const ringBorder = isUnlocked
    ? 'border-emerald-400/50 shadow-[0_0_32px_rgba(52,211,153,0.28)]'
    : isError
    ? 'border-rose-400/50 shadow-[0_0_28px_rgba(251,113,133,0.25)]'
    : isBusy || isTyping
    ? 'border-[#E06D43]/55 shadow-[0_0_28px_rgba(224,109,67,0.25)]'
    : 'border-white/[0.12] shadow-[0_20px_45px_rgba(0,0,0,0.85)]';

  const tickColor = isUnlocked
    ? 'rgba(52, 211, 153, 0.5)'
    : isError
    ? 'rgba(251, 113, 133, 0.5)'
    : isBusy || isTyping
    ? 'rgba(224, 109, 67, 0.65)'
    : 'rgba(236, 232, 225, 0.25)';

  const label = isUnlocked
    ? 'VAULT OPEN'
    : isBusy
    ? 'VERIFYING…'
    : isError
    ? 'MISMATCH'
    : isTyping
    ? 'KEY INPUT'
    : 'SEALED';

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      animate={isError ? { x: [-4, 4, -3, 3, 0] } : { x: 0 }}
      transition={{ duration: 0.3 }}
      aria-label={`Vault status: ${label}`}
      className="group flex flex-col items-center gap-2 cursor-pointer focus:outline-none"
    >
      {/* Outer Machined Bezel */}
      <div
        className={`relative h-24 w-24 rounded-full bg-[#0D0D0F]/95 border p-1.5 backdrop-blur-md transition-all duration-300 ${ringBorder}`}
      >
        {/* Rotating Conic Tick Scale (Pure CSS, no SVG) */}
        <motion.div
          animate={{ rotate: isUnlocked ? 180 : isBusy ? 360 : isTyping ? 45 : 0 }}
          transition={
            isBusy
              ? { repeat: Infinity, duration: 1.4, ease: 'linear' }
              : { type: 'spring', stiffness: 120, damping: 16 }
          }
          className="h-full w-full rounded-full p-2 flex items-center justify-center"
          style={{
            background: `repeating-conic-gradient(from 0deg, ${tickColor} 0deg 2deg, transparent 2deg 15deg)`,
            WebkitMaskImage:
              'radial-gradient(circle, transparent 54%, black 55%, black 100%)',
            maskImage:
              'radial-gradient(circle, transparent 54%, black 55%, black 100%)',
          }}
        />

        {/* Recessed Inner OLED Core */}
        <div className="absolute inset-3.5 rounded-full bg-[#111114] border border-white/[0.1] shadow-[inset_0_4px_12px_rgba(0,0,0,0.85)] flex items-center justify-center">
          <div
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 ${
              isUnlocked
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                : isError
                ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                : 'bg-[#E06D43]/12 border-[#E06D43]/30 text-[#E06D43]'
            }`}
          >
            {isUnlocked ? (
              <Unlock className="w-4 h-4" />
            ) : isError ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
          </div>
        </div>
      </div>

      {/* Status Micro-Label */}
      <span
        className={`font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] transition-colors ${
          isUnlocked
            ? 'text-emerald-400'
            : isError
            ? 'text-rose-400'
            : isBusy || isTyping
            ? 'text-[#E06D43]'
            : 'text-white/50 group-hover:text-white/80'
        }`}
      >
        {label}
      </span>
    </motion.button>
  );
};
