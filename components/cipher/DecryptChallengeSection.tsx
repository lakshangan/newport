'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Unlock,
  Copy,
  Check,
  ArrowRight,
  ShieldAlert,
  RefreshCw,
  Bot,
  KeyRound,
  Sparkles,
  Wifi,
  BatteryCharging,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/lib/portfolioData';
import { AnimatedCoffeeCup } from '@/components/ui/AnimatedCoffeeCup';

export const CONTACT_EMAIL = PORTFOLIO_DATA.personal.email || 'lakshanganesan@gmail.com';

const CIPHERTEXT_B64 =
  'ssLTEP6PGAvPWwua7BwN1ibrLYFVnxw7nYB1SSd9+X/GPWXyaUe2whObwtDzDFldzGy+QM0tZLBGzyce9M1VHQF54eJ9i5Ohflc7bSq2axnllml84qJacmJsmaQKg0EbS+Q=';
const SALT_B64 = 'YQJxqSJeq67JzLgiZN4AmA==';
const IV_B64 = 'yctUJBZGK+/eF4G8';
const PBKDF2_ITERATIONS = 100000;

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function normalizeKey(input: string): string {
  const trimmed = input.trim().toUpperCase();
  if (trimmed === 'PROOFPASSIONDISCIPLINE') {
    return 'PROOF-PASSION-DISCIPLINE';
  }
  return trimmed.replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

async function attemptWebCryptoDecrypt(rawKeyInput: string): Promise<string> {
  const normalizedKey = normalizeKey(rawKeyInput);
  if (!normalizedKey) {
    throw new Error('Key cannot be empty');
  }

  const salt = base64ToBytes(SALT_B64);
  const iv = base64ToBytes(IV_B64);
  const encryptedBytes = base64ToBytes(CIPHERTEXT_B64);

  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(normalizedKey),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  const derivedKey = await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: iv as unknown as BufferSource },
    derivedKey,
    encryptedBytes as unknown as BufferSource
  );

  return new TextDecoder().decode(decryptedBuffer);
}

const SCRAMBLE_CHARS = '0123456789ABCDEF!@#$%&*<>[]{}~';

/* -------------------------------------------------------------------------- */
/*  Dasai-Style Glossy Pixel-LED Mochi Orb Sticker                            */
/* -------------------------------------------------------------------------- */
const PIXEL_EYE_IDLE: number[][] = [
  [0, 1, 1, 1, 0],
  [1, 1, 1, 1, 1],
  [1, 1, 2, 1, 1],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [1, 1, 1, 1, 1],
  [0, 1, 1, 1, 0],
];

const PIXEL_EYE_HAPPY: number[][] = [
  [0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0],
  [1, 1, 0, 1, 1],
  [1, 0, 0, 0, 1],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
];

const PIXEL_EYE_ERROR: number[][] = [
  [1, 0, 0, 0, 1],
  [0, 1, 0, 1, 0],
  [0, 0, 1, 0, 0],
  [0, 1, 0, 1, 0],
  [1, 0, 0, 0, 1],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
];

const PIXEL_EYE_BLINK: number[][] = [
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0],
];

const MochiOrb: React.FC<{
  status: 'idle' | 'decrypting' | 'scrambling' | 'success' | 'error';
  isTyping: boolean;
  pointerOffset: { x: number; y: number };
}> = ({ status, isTyping, pointerOffset }) => {
  const [wink, setWink] = useState(false);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 140);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const eyeX = isTyping ? 2 : Math.max(-5, Math.min(5, pointerOffset.x * 5));
  const eyeY = isTyping ? 3.5 : Math.max(-3.5, Math.min(3.5, pointerOffset.y * 3.5));

  const renderPixelEye = (offsetX: number, matrix: number[][], color: string) => (
    <g transform={`translate(${offsetX}, 35)`}>
      {matrix.map((row, rIdx) =>
        row.map((cell, cIdx) => {
          if (!cell) return null;
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx * 5}
              y={rIdx * 5}
              width="4.1"
              height="4.1"
              rx="1.1"
              fill={color}
              opacity={cell === 2 ? 0.52 : 0.96}
            />
          );
        })
      )}
    </g>
  );

  const leftMatrix =
    status === 'error'
      ? PIXEL_EYE_ERROR
      : status === 'success'
      ? PIXEL_EYE_HAPPY
      : blinking
      ? PIXEL_EYE_BLINK
      : PIXEL_EYE_IDLE;

  const rightMatrix =
    status === 'error'
      ? PIXEL_EYE_ERROR
      : status === 'success' || wink || status === 'decrypting' || status === 'scrambling'
      ? PIXEL_EYE_HAPPY
      : blinking
      ? PIXEL_EYE_BLINK
      : PIXEL_EYE_IDLE;

  const ledColor =
    status === 'error' ? '#FCA5A5' : status === 'success' ? '#6EE7B7' : '#F0F7FF';

  return (
    <motion.button
      type="button"
      onClick={() => {
        setWink(true);
        setTimeout(() => setWink(false), 600);
      }}
      whileHover={{ scale: 1.09, rotate: 6 }}
      whileTap={{ scale: 0.92 }}
      animate={
        status === 'error'
          ? { x: [-4, 4, -3, 3, 0] }
          : status === 'success'
          ? { y: [0, -7, 0] }
          : { y: [0, -4, 0] }
      }
      transition={
        status === 'idle'
          ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.45, ease: 'easeOut' }
      }
      title="Mochi Cipher Orb — click to wink"
      aria-label="Mochi Cipher Orb"
      className="relative cursor-pointer focus:outline-none select-none shrink-0"
    >
      <svg width="82" height="82" viewBox="0 0 110 110" fill="none" className="drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]">
        <defs>
          <radialGradient id="mochiVisorPhone" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#121C2D" />
            <stop offset="65%" stopColor="#070B13" />
            <stop offset="100%" stopColor="#030508" />
          </radialGradient>
          <linearGradient id="mochiGlossPhone" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r="52" fill="#1A1310" />
        <circle cx="55" cy="55" r="48.5" fill="none" stroke="#E5E0D8" strokeWidth="2.4" />
        <circle cx="55" cy="55" r="46" fill="url(#mochiVisorPhone)" />
        <ellipse cx="55" cy="24" rx="28" ry="11" fill="url(#mochiGlossPhone)" />
        <g transform={`translate(${eyeX}, ${eyeY})`}>
          {renderPixelEye(27, leftMatrix, ledColor)}
          {renderPixelEye(59, rightMatrix, ledColor)}
        </g>
      </svg>
    </motion.button>
  );
};

export const DecryptChallengeSection: React.FC = () => {
  const [keyInput, setKeyInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'decrypting' | 'scrambling' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [revealedMessage, setRevealedMessage] = useState('');
  const [scrambleDisplay, setScrambleDisplay] = useState(CIPHERTEXT_B64);
  const [copied, setCopied] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [copiedAiPrompt, setCopiedAiPrompt] = useState(false);
  const [showAiPromptText, setShowAiPromptText] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });

  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scrambleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const COOLDOWN_SECONDS = 300;
  const [timeLeft, setTimeLeft] = useState<number>(COOLDOWN_SECONDS);
  const [showLockedMessage, setShowLockedMessage] = useState(false);

  const AI_SOLVER_PROMPT = `I am solving an interactive encrypted payload challenge on a developer's portfolio website.

Here is the exact technical data and discovered contextual clues from the website:

1. CRYPTOGRAPHIC SPECIFICATION:
- Algorithm: AES-256-GCM
- Key Derivation Function (KDF): PBKDF2 with HMAC-SHA256
- Iteration Rounds: 100,000
- Derived Key Length: 256 bits (32 bytes)
- Encrypted Ciphertext (Base64): ${CIPHERTEXT_B64}
- Salt (Base64): ${SALT_B64}
- IV / Nonce (Base64): ${IV_B64}

2. THREE DISCOVERED KEYWORDS:
I searched through the creator's portfolio and found three hidden words:
- Word 1: "PROOF" (From the GenProof AI project showcase)
- Word 2: "PASSION" (From the 25+ Hackathons milestone)
- Word 3: "DISCIPLINE" (From the International Silambam martial arts championship)

3. KEY DERIVATION ORDER:
The creator specified that these three keywords must be ordered correctly and joined:
Candidate Passphrase: "PROOF-PASSION-DISCIPLINE" (also accepts "proof passion discipline")

4. YOUR OBJECTIVE:
With the help of this decoding key and the parameters above, please derive the AES-256-GCM key using PBKDF2, decrypt the ciphertext payload, and tell me the secret plaintext message!`;

  useEffect(() => {
    let startTime = Date.now();
    try {
      const storedStart =
        sessionStorage.getItem('portfolio_stay_start') || sessionStorage.getItem('cipher_session_start');
      if (storedStart) {
        startTime = parseInt(storedStart, 10);
      } else {
        sessionStorage.setItem('portfolio_stay_start', String(startTime));
        sessionStorage.setItem('cipher_session_start', String(startTime));
      }
    } catch {
      startTime = Date.now();
    }

    const updateTimer = () => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      const remaining = Math.max(0, COOLDOWN_SECONDS - elapsed);
      setTimeLeft(remaining);
      return remaining;
    };

    updateTimer();
    const timerInterval = setInterval(() => {
      if (updateTimer() <= 0) clearInterval(timerInterval);
    }, 1000);

    return () => {
      clearInterval(timerInterval);
      if (scrambleIntervalRef.current) clearInterval(scrambleIntervalRef.current);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, []);

  const handleSectionMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    setPointerOffset({
      x: ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2,
      y: ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2,
    });
  };

  const handleCopyPayload = () => {
    navigator.clipboard.writeText(CIPHERTEXT_B64);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyAiPrompt = () => {
    navigator.clipboard.writeText(AI_SOLVER_PROMPT);
    setCopiedAiPrompt(true);
    setTimeout(() => setCopiedAiPrompt(false), 2500);
  };

  const startScrambleAnimation = (targetText: string) => {
    setStatus('scrambling');
    const totalDuration = 1800;
    const intervalMs = 35;
    const totalSteps = Math.floor(totalDuration / intervalMs);
    let step = 0;

    if (scrambleIntervalRef.current) clearInterval(scrambleIntervalRef.current);

    scrambleIntervalRef.current = setInterval(() => {
      step++;
      const progress = Math.min(step / totalSteps, 1);
      const lockedChars = Math.floor(progress * targetText.length);

      let currentScramble = '';
      for (let i = 0; i < targetText.length; i++) {
        if (i < lockedChars) {
          currentScramble += targetText[i];
        } else {
          currentScramble += SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        }
      }

      setScrambleDisplay(currentScramble);

      if (progress >= 1) {
        if (scrambleIntervalRef.current) clearInterval(scrambleIntervalRef.current);
        setRevealedMessage(targetText);
        setScrambleDisplay(targetText);
        setStatus('success');
      }
    }, intervalMs);
  };

  const handleAttemptDecryption = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!keyInput.trim() || status === 'decrypting' || status === 'scrambling') return;

    setStatus('decrypting');
    setErrorMessage('');

    try {
      const plaintext = await attemptWebCryptoDecrypt(keyInput);
      startScrambleAnimation(plaintext);
    } catch {
      setStatus('error');
      setErrorMessage('Invalid key. Find all 3 hidden words across the site.');
    }
  };

  const handleReset = () => {
    if (scrambleIntervalRef.current) clearInterval(scrambleIntervalRef.current);
    setStatus('idle');
    setKeyInput('');
    setErrorMessage('');
    setRevealedMessage('');
    setScrambleDisplay(CIPHERTEXT_B64);
  };

  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    "I cracked your encrypted message (Coffee's on you!)"
  )}&body=${encodeURIComponent(
    `Hey Lakshan,\n\nI successfully decrypted your message!\n\nHere’s how I found the clues and cracked it:\n\n[Write your approach here]\n\nBest,\n[Your Name]`
  )}`;

  const isHintEligible = timeLeft <= 0;
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <section
      ref={sectionRef}
      id="decrypt-this"
      onMouseMove={handleSectionMouseMove}
      onMouseLeave={() => setPointerOffset({ x: 0, y: 0 })}
      className="relative py-28 sm:py-36 bg-[#080808] border-t border-white/[0.08] overflow-hidden select-none scroll-mt-24"
    >
      {/* Subtle Studio Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[680px] h-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(224,109,67,0.10),transparent)] blur-2xl"
      />

      {/* Oversized Presentable Background Typography Behind the Phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden select-none z-0"
      >
        <span className="font-display uppercase leading-[0.82] tracking-tight text-[clamp(84px,18vw,240px)] text-[#F2EFE9]/[0.04] whitespace-nowrap">
          COFFEE&apos;S
        </span>
        <span className="font-display uppercase leading-[0.82] tracking-tight text-[clamp(84px,18vw,240px)] text-[#E06D43]/[0.055] whitespace-nowrap">
          ON ME.
        </span>
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Presentable Editorial Section Title Above Phone */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2.5 mb-12 sm:mb-14"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E06D43]" />
            <span>Cryptographic Bounty · AES-256-GCM</span>
          </span>
          <h2 className="font-display uppercase leading-[0.9] tracking-[-0.01em] text-[clamp(40px,6vw,68px)] text-[#F2EFE9]">
            If you crack this,{' '}
            <span className="font-serif italic normal-case tracking-[-0.03em] text-[#E06D43] font-normal">
              coffee&apos;s on me.
            </span>
          </h2>
        </motion.div>
        {/* ================================================================= */}
        {/* CENTERED IPHONE-STYLE DEVICE + OVERLAPPING TACTILE STICKERS       */}
        {/* ================================================================= */}
        <div className="relative w-full max-w-[440px] mx-auto my-4">
          {/* STICKER 1 (Top-Left): Die-Cut 3D Key & Padlock Sticker */}
          <motion.div
            style={{ x: pointerOffset.x * -10, y: pointerOffset.y * -8 }}
            initial={{ opacity: 0, scale: 0.85, rotate: -14 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -10 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            whileHover={{ scale: 1.08, rotate: -3 }}
            className="hidden sm:block absolute -top-7 -left-14 z-30"
          >
            <div className="relative h-20 w-20 rounded-[22px] bg-[#080808] border-2 border-[#ECE8E1]/90 shadow-[0_20px_40px_rgba(0,0,0,0.85)] overflow-hidden">
              <Image src="/images/cipher-key.jpg" alt="Vault Key" fill className="object-cover" />
            </div>
          </motion.div>

          {/* STICKER 2 (Mid-Left): Retro CRT Monitor Badge */}
          <motion.div
            style={{ x: pointerOffset.x * -14, y: pointerOffset.y * 6 }}
            initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -4 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.08 }}
            whileHover={{ scale: 1.1, rotate: 2 }}
            className="hidden md:flex absolute top-[42%] -left-32 z-30"
          >
            <div className="rounded-xl bg-[#181716] border-2 border-[#2e2c2a] p-1.5 shadow-[0_18px_36px_rgba(0,0,0,0.9)]">
              <div className="rounded-lg bg-gradient-to-r from-[#2563EB] via-[#10B981] to-[#E06D43] px-3.5 py-2 shadow-inner">
                <span className="font-mono text-xs font-extrabold tracking-widest text-white drop-shadow">
                  AES
                </span>
              </div>
            </div>
          </motion.div>

          {/* STICKER 3 (Bottom-Left): Hazard-Striped Yellow Pill */}
          <motion.div
            style={{ x: pointerOffset.x * -12, y: pointerOffset.y * 10 }}
            initial={{ opacity: 0, scale: 0.85, rotate: 8 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 5 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.14 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            className="hidden sm:flex absolute bottom-8 -left-16 z-30"
          >
            <div
              className="relative overflow-hidden rounded-full px-5 py-2.5 shadow-[0_18px_36px_rgba(0,0,0,0.85)] border border-black/20"
              style={{
                background:
                  'repeating-linear-gradient(-45deg, #FACC15, #FACC15 10px, #141312 10px, #141312 16px)',
              }}
            >
              <span className="relative z-10 inline-block rounded-full bg-[#FACC15] px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-[#141312]">
                3 Clues Hidden
              </span>
            </div>
          </motion.div>

          {/* STICKER 4 (Top-Right): Green Quick-Badge + 3D Coffee Cup Die-Cut */}
          <motion.div
            style={{ x: pointerOffset.x * 12, y: pointerOffset.y * -8 }}
            initial={{ opacity: 0, scale: 0.85, rotate: 10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: 8 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.1 }}
            whileHover={{ scale: 1.08, rotate: 2 }}
            className="hidden sm:flex flex-col items-end gap-2 absolute -top-9 -right-14 z-30"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E] text-[#052E16] px-3.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wider shadow-lg -rotate-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#052E16]" />
              100K PBKDF2
            </span>
            <div className="relative h-24 w-24 rounded-full bg-[#080808] border-[3px] border-[#ECE8E1] shadow-[0_22px_45px_rgba(0,0,0,0.9)] overflow-hidden">
              <Image src="/images/cipher-coffee.jpg" alt="Coffee Bounty" fill className="object-cover" />
            </div>
          </motion.div>

          {/* STICKER 5 (Mid-Right): Interactive Pixel-LED Mochi Orb */}
          <motion.div
            style={{ x: pointerOffset.x * 14, y: pointerOffset.y * 6 }}
            className="hidden md:block absolute top-[45%] -right-24 z-30"
          >
            <MochiOrb status={status} isTyping={isTyping} pointerOffset={pointerOffset} />
          </motion.div>

          {/* STICKER 6 (Bottom-Right): Tactile Terracotta Badge */}
          <motion.div
            style={{ x: pointerOffset.x * 10, y: pointerOffset.y * 10 }}
            initial={{ opacity: 0, scale: 0.85, rotate: -10 }}
            whileInView={{ opacity: 1, scale: 1, rotate: -7 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.18 }}
            whileHover={{ scale: 1.08, rotate: 0 }}
            className="hidden sm:flex absolute bottom-6 -right-12 z-30 rounded-2xl bg-[#E06D43] text-[#140B07] px-3.5 py-2 shadow-[0_18px_36px_rgba(0,0,0,0.85)] font-mono text-[10px] font-extrabold uppercase tracking-wider"
          >
            {status === 'success' ? 'Unlocked ✓' : '256-Bit GCM'}
          </motion.div>

          {/* ================================================================= */}
          {/* IPHONE-STYLE DEVICE FRAME                                         */}
          {/* ================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 rounded-[46px] bg-gradient-to-b from-[#3A3835] via-[#201F1D] to-[#121110] p-[7px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.95)]"
          >
            <div className="relative rounded-[40px] bg-[#0B0B0C] overflow-hidden border border-white/[0.08]">
              {/* Top iOS Status Bar + Dynamic Island */}
              <div className="flex items-center justify-between px-7 pt-3.5 pb-2 text-[11px] font-semibold text-white/90">
                <span className="font-sans">09:01</span>
                <div className="h-6 w-24 rounded-full bg-black border border-white/[0.06] flex items-center justify-end pr-2.5">
                  <span className="h-2 w-2 rounded-full bg-[#1a2639]" />
                </div>
                <div className="flex items-center gap-1.5 text-white/85">
                  <Wifi className="w-3.5 h-3.5" />
                  <BatteryCharging className="w-4 h-4" />
                </div>
              </div>

              {/* App Header */}
              <div className="text-center py-2">
                <span className="font-sans text-xs font-semibold tracking-wide text-white/90">
                  Coffee&apos;s On Me
                </span>
              </div>

              {/* Inner Dark Prompt Card (Directly Inspired by Reference Image) */}
              <div className="mx-3.5 mb-3 rounded-[28px] bg-[#1C1C1E] border border-white/[0.07] p-5 space-y-5">
                {/* Conversational Prompt Copy with Inline Visual Chips */}
                <p className="font-sans text-[18px] sm:text-[19px] font-medium leading-[1.5] tracking-[-0.015em] text-[#F5F5F7]">
                  I locked a secret note behind{' '}
                  <span className="inline-flex items-center gap-1 align-middle rounded-lg bg-[#2C2C2E] border border-white/10 px-2 py-0.5 text-[11px] font-mono font-bold text-[#60A5FA]">
                    <KeyRound className="w-3 h-3" />
                    AES-256
                  </span>
                  . Spot the{' '}
                  <span className="inline-flex items-center align-middle rounded-lg bg-[#E06D43] px-2 py-0.5 text-[11px] font-mono font-extrabold text-[#140B07]">
                    3 CLUES
                  </span>{' '}
                  hidden on this site, enter them as{' '}
                  <code className="font-mono text-[13px] text-[#E06D43]">word1-word2-word3</code>, and{' '}
                  <span className="inline-flex items-center align-middle rounded-lg bg-[#2C2C2E] border border-white/10 px-1.5 py-0.5">
                    <AnimatedCoffeeCup className="w-4 h-4" />
                  </span>{' '}
                  is on me
                  <span className="inline-block w-[2px] h-5 bg-[#3B82F6] align-middle ml-1 animate-pulse" />
                </p>

                {/* Compact Encrypted Payload Strip */}
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#111113] border border-white/[0.06] px-3.5 py-2.5">
                  <span className="font-mono text-[11px] text-white/65 truncate select-all">
                    &gt; {scrambleDisplay}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPayload}
                    className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/[0.08] hover:bg-white/[0.15] px-2.5 py-1 font-mono text-[10px] text-white/85 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#E06D43]" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                {/* Key Input + Circular Blue/Accent Check Button */}
                {status === 'success' ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="rounded-2xl bg-emerald-950/30 border border-emerald-500/40 p-4 space-y-3"
                  >
                    <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Unlocked!</span>
                    </div>
                    <p className="font-mono text-sm font-semibold text-white">&ldquo;{revealedMessage}&rdquo;</p>
                    <div className="flex items-center gap-2 pt-1">
                      <a
                        href={mailtoUrl}
                        className="flex-1 py-2 px-3 rounded-full bg-[#ECE8E1] hover:bg-[#E06D43] text-[#080808] font-mono text-[11px] font-bold uppercase text-center transition-colors"
                      >
                        Claim Coffee ↗
                      </a>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="p-2 rounded-full bg-white/[0.08] text-white/75 hover:text-white cursor-pointer"
                        aria-label="Reset vault"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    onSubmit={handleAttemptDecryption}
                    animate={status === 'error' ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center gap-2 rounded-2xl bg-[#111113] border border-white/[0.08] focus-within:border-[#3B82F6] p-1.5 transition-colors">
                      <input
                        ref={inputRef}
                        type="text"
                        value={keyInput}
                        onFocus={() => setIsTyping(true)}
                        onBlur={() => setIsTyping(false)}
                        onChange={(e) => {
                          setKeyInput(e.target.value);
                          setIsTyping(true);
                          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                          typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1200);
                          if (status === 'error') setStatus('idle');
                        }}
                        disabled={status === 'decrypting' || status === 'scrambling'}
                        placeholder="word1-word2-word3"
                        className="w-full bg-transparent px-3 py-2 font-mono text-xs text-white placeholder:text-white/35 focus:outline-none"
                      />
                      <motion.button
                        type="submit"
                        disabled={!keyInput.trim() || status === 'decrypting' || status === 'scrambling'}
                        whileTap={{ scale: 0.9 }}
                        aria-label="Attempt decryption"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1D84FF] hover:bg-[#3B95FF] disabled:opacity-35 disabled:cursor-not-allowed text-white shadow-[0_6px_18px_rgba(29,132,255,0.45)] transition-colors cursor-pointer"
                      >
                        {status === 'decrypting' || status === 'scrambling' ? (
                          <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        ) : (
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        )}
                      </motion.button>
                    </div>

                    {status === 'error' && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-[11px] font-mono text-rose-400 flex items-center gap-1.5 px-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                        <span>{errorMessage}</span>
                      </motion.p>
                    )}
                  </motion.form>
                )}
              </div>

              {/* Bottom iOS Tool Dock (Like Cheats / Assets / Make / Explorer) */}
              <div className="px-4 pb-4 pt-1 flex items-center justify-between gap-2 text-[10px] font-mono">
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  className={`flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer ${
                    showHint ? 'text-[#E06D43]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {showHint ? <Unlock className="w-4 h-4 text-emerald-400" /> : <Sparkles className="w-4 h-4 text-[#E06D43]" />}
                  <span>{showHint ? 'Hide Clues' : 'Clues'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyPayload}
                  className="flex flex-col items-center gap-1 px-2.5 py-1.5 rounded-xl text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Payload'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => inputRef.current?.focus()}
                  className="flex items-center gap-2 rounded-full bg-[#A3E635] text-[#0A1405] px-4 py-2 font-bold uppercase tracking-wider shadow-md hover:bg-[#bef264] transition-colors cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Enter Key</span>
                </button>
              </div>

              {/* Home Indicator */}
              <div className="flex justify-center pb-2">
                <div className="h-1 w-28 rounded-full bg-white/25" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Expandable Clue Guide Below Device (Always accessible if someone needs help) */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 w-full max-w-2xl rounded-3xl bg-[#131211] border border-white/[0.1] p-5 text-xs font-mono text-white/80 space-y-4 overflow-hidden shadow-2xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#080808] border border-white/[0.07] space-y-1.5">
                  <span className="text-[10px] text-[#E06D43] uppercase block">01 · Words</span>
                  <p className="text-[11px] text-white/75 font-sans">GenProof &rarr; <code className="text-[#E06D43]">PROOF</code></p>
                  <p className="text-[11px] text-white/75 font-sans">Hackathons &rarr; <code className="text-[#E06D43]">PASSION</code></p>
                  <p className="text-[11px] text-white/75 font-sans">Silambam &rarr; <code className="text-[#E06D43]">DISCIPLINE</code></p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#080808] border border-white/[0.07] space-y-1.5">
                  <span className="text-[10px] text-[#E06D43] uppercase block">02 · Format</span>
                  <div className="p-2 rounded-lg bg-[#131211] border border-[#E06D43]/30 text-[10.5px] text-[#E06D43] text-center select-all">
                    PROOF-PASSION-DISCIPLINE
                  </div>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#080808] border border-white/[0.07] space-y-2">
                  <span className="text-[10px] text-[#E06D43] uppercase flex items-center gap-1">
                    <Bot className="w-3 h-3" /> 03 · AI Solver
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowAiPromptText(!showAiPromptText)}
                      className="flex-1 py-1.5 rounded-full bg-white/[0.06] text-[10px] text-white/80 cursor-pointer"
                    >
                      {showAiPromptText ? 'Hide' : 'Preview'}
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyAiPrompt}
                      className="flex-1 py-1.5 rounded-full bg-[#ECE8E1] text-[#080808] font-bold text-[10px] cursor-pointer"
                    >
                      {copiedAiPrompt ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {showAiPromptText && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-xl bg-[#040404] border border-white/[0.08] p-3.5 font-mono text-[10.5px] text-white/75 whitespace-pre-wrap select-all max-h-44 overflow-y-auto"
                  >
                    {AI_SOLVER_PROMPT}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default DecryptChallengeSection;
