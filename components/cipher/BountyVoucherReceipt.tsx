'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

interface BountyVoucherReceiptProps {
  revealedMessage: string;
  attempts: number;
  matchedClues: number;
  solveSeconds: number;
  linkedinUrl: string;
  onReset: () => void;
}

// Deterministic bar widths (px) for a realistic Code-128 style CSS barcode (no SVG)
const BARCODE_PATTERN = [
  2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 1,
  2, 3, 1, 2, 1, 1, 2, 2, 3, 1, 1, 2, 1, 3, 1, 2,
];

function formatSolveTime(seconds: number): string {
  if (seconds < 60) return `${Math.max(1, seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return `${mins}m ${rem}s`;
}

/**
 * Interactive thermal-printed Bounty Voucher receipt that emerges below
 * the iPhone Duo upon successful decryption. Built with pure HTML/CSS.
 */
export const BountyVoucherReceipt: React.FC<BountyVoucherReceiptProps> = ({
  revealedMessage,
  attempts,
  matchedClues,
  solveSeconds,
  linkedinUrl,
  onReset,
}) => {
  const voucherCode = `CFE-CA01-${String(7082 + attempts).slice(-4)}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className="relative mt-6 w-full max-w-[340px] mx-auto flex flex-col items-center"
    >
      {/* Recessed Thermal Printer Slot Lip */}
      <div
        aria-hidden="true"
        className="w-[356px] max-w-[94vw] h-3 rounded-full bg-[#040405] border border-white/[0.1] shadow-[inset_0_3px_8px_rgba(0,0,0,0.95),0_1px_0_rgba(255,255,255,0.06)] z-10"
      />

      {/* Printed Receipt Body */}
      <motion.div
        initial={{ clipPath: 'inset(0 0 100% 0)', y: -10 }}
        animate={{ clipPath: 'inset(0 0 0% 0)', y: 0 }}
        transition={{ duration: 0.75, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="relative -mt-1.5 w-full bg-[#F4F0E8] text-[#141312] shadow-[0_30px_70px_rgba(0,0,0,0.85)]"
      >
        {/* Top Printer Shadow */}
        <div
          aria-hidden="true"
          className="h-4 w-full bg-gradient-to-b from-black/20 to-transparent"
        />

        <div className="px-6 pt-1 pb-5 space-y-4">
          {/* Voucher Micro Header */}
          <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#141312]/50">
            <span>Connect Pass</span>
            <span className="flex items-center gap-1.5 font-semibold text-[#141312]/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              {voucherCode}
            </span>
          </div>

          {/* Title + Interactive Rubber Stamp */}
          <div className="relative flex items-start justify-between gap-3 pt-1">
            <div>
              <h3 className="font-serif text-[26px] leading-[1.05] tracking-[-0.02em] text-[#141312]">
                Let&apos;s connect.
              </h3>
              <p className="font-serif italic text-[24px] leading-[1.08] text-[#C75B32]">
                On LinkedIn.
              </p>
            </div>

            {/* Tilted Circular Rubber Stamp */}
            <motion.div
              whileHover={{ scale: 1.08, rotate: -6 }}
              whileTap={{ scale: 0.94 }}
              className="shrink-0 -rotate-12 h-16 w-16 rounded-full border-2 border-[#C75B32]/80 bg-[#C75B32]/[0.06] flex flex-col items-center justify-center text-center p-1 select-none cursor-default"
            >
              <span className="font-mono text-[6.5px] font-bold uppercase tracking-[0.14em] text-[#C75B32]">
                Vault #1
              </span>
              <span className="font-mono text-[9px] font-extrabold uppercase tracking-[0.08em] text-[#C75B32] leading-tight">
                Cracked
              </span>
              <span className="font-mono text-[6.5px] font-bold uppercase tracking-[0.14em] text-[#C75B32]">
                ★ Valid
              </span>
            </motion.div>
          </div>

          {/* Dotted Telemetry Specs */}
          <div className="border-t border-dashed border-[#141312]/20 pt-3 space-y-1.5 font-mono text-[10px]">
            {[
              ['CIPHER', 'AES-256-GCM'],
              ['KDF', 'PBKDF2 · 100K'],
              ['ATTEMPTS', String(attempts)],
              ['CLUES MATCHED', `${matchedClues} / 3`],
              ['SOLVE TIME', formatSolveTime(solveSeconds)],
            ].map(([label, val]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[#141312]/45 tracking-[0.12em]">{label}</span>
                <span className="font-bold text-[#141312]/85">{val}</span>
              </div>
            ))}
          </div>

          {/* Decrypted Payload Quote Box */}
          <div className="rounded-xl bg-[#EAE4D7] border border-[#141312]/10 p-3.5 space-y-1.5">
            <span className="block font-mono text-[8.5px] uppercase tracking-[0.18em] text-[#141312]/45">
              Decrypted Payload
            </span>
            <p className="font-serif italic text-[13px] leading-[1.45] text-[#141312]">
              &ldquo;{revealedMessage}&rdquo;
            </p>
            <p className="font-sans text-[11px] leading-[1.4] text-[#141312]/70 pt-1 border-t border-[#141312]/10">
              Message me on LinkedIn to start a conversation—if we ever meet in person, coffee&apos;s on me.
            </p>
          </div>
        </div>

        {/* Ticket Side Notch Cutouts + Dashed Tear Line */}
        <div className="relative flex items-center">
          <span
            aria-hidden="true"
            className=" -ml-2.5 h-5 w-5 rounded-full bg-[#080808] shrink-0"
          />
          <div className="w-full border-t border-dashed border-[#141312]/25" />
          <span
            aria-hidden="true"
            className="-mr-2.5 h-5 w-5 rounded-full bg-[#080808] shrink-0"
          />
        </div>

        {/* Pure CSS Barcode + Claim CTA */}
        <div className="px-6 pt-3 pb-5 space-y-3.5">
          <div className="flex flex-col items-center gap-1.5">
            <div
              aria-hidden="true"
              className="flex items-stretch justify-center gap-[2px] h-9 w-full overflow-hidden"
            >
              {BARCODE_PATTERN.map((w, idx) => (
                <span
                  key={idx}
                  className="bg-[#141312] inline-block"
                  style={{ width: `${w * 2}px`, opacity: idx % 3 === 0 ? 0.92 : 0.78 }}
                />
              ))}
            </div>
            <span className="font-mono text-[8.5px] tracking-[0.26em] text-[#141312]/50">
              {voucherCode}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2.5 px-4 rounded-full bg-[#141312] hover:bg-[#C75B32] text-[#F4F0E8] font-mono text-[10.5px] font-bold uppercase tracking-[0.14em] text-center transition-colors"
            >
              Chat on LinkedIn ↗
            </a>
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset vault and try again"
              className="h-9 w-9 shrink-0 flex items-center justify-center rounded-full border border-[#141312]/20 hover:bg-[#141312]/10 text-[#141312] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Serrated Receipt Bottom Edge (Pure CSS) */}
        <div
          aria-hidden="true"
          className="h-2.5 w-full bg-[#080808]"
          style={{
            backgroundImage:
              'linear-gradient(135deg, #F4F0E8 50%, transparent 50%), linear-gradient(225deg, #F4F0E8 50%, transparent 50%)',
            backgroundPosition: '0 0, 0 0',
            backgroundSize: '12px 12px',
            backgroundRepeat: 'repeat-x',
          }}
        />
      </motion.div>
    </motion.div>
  );
};
