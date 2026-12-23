'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Unlock,
  Copy,
  Check,
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  Bot,
  KeyRound,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '@/lib/portfolioData';
import { SceneGate } from '@/components/3d/SceneGate';
import { AnimatedCoffeeCup } from '@/components/ui/AnimatedCoffeeCup';
import { KineticVaultDial } from '@/components/cipher/KineticVaultDial';
import { BountyVoucherReceipt } from '@/components/cipher/BountyVoucherReceipt';

const IphoneDuoFoldScene = dynamic(
  () => import('@/components/3d/IphoneDuoFoldScene').then((m) => m.IphoneDuoFoldScene),
  { ssr: false }
);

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
/*  Dasai-Style Glossy Pixel-LED Mochi Orb                                    */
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
          <radialGradient id="mochiVisorDuo" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#121C2D" />
            <stop offset="65%" stopColor="#070B13" />
            <stop offset="100%" stopColor="#030508" />
          </radialGradient>
          <linearGradient id="mochiGlossDuo" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <circle cx="55" cy="55" r="52" fill="#1A1310" />
        <circle cx="55" cy="55" r="48.5" fill="none" stroke="#E5E0D8" strokeWidth="2.4" />
        <circle cx="55" cy="55" r="46" fill="url(#mochiVisorDuo)" />
        <ellipse cx="55" cy="24" rx="28" ry="11" fill="url(#mochiGlossDuo)" />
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
  const [isPhoneOpen, setIsPhoneOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [pointerOffset, setPointerOffset] = useState({ x: 0, y: 0 });
  const [attempts, setAttempts] = useState(0);
  const [solveSeconds, setSolveSeconds] = useState(1);

  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const voucherRef = useRef<HTMLDivElement>(null);
  const solveStartRef = useRef<number | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const scrambleIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const matchedClues = (['proof', 'passion', 'discipline'] as const).filter((w) =>
    keyInput.toLowerCase().includes(w)
  ).length;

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
    const sec = sectionRef.current;
    if (sec && !hasAutoOpened) {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setHasAutoOpened(true);
            setTimeout(() => setIsPhoneOpen(true), 220);
            io.disconnect();
          }
        },
        { threshold: 0.35 }
      );
      io.observe(sec);
      return () => io.disconnect();
    }
  }, [hasAutoOpened]);

  useEffect(() => {
    return () => {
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
        if (solveStartRef.current) {
          setSolveSeconds(Math.max(1, Math.round((Date.now() - solveStartRef.current) / 1000)));
        }
        setStatus('success');
      }
    }, intervalMs);
  };

  const handleAttemptDecryption = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!keyInput.trim() || status === 'decrypting' || status === 'scrambling') return;

    if (!solveStartRef.current) {
      solveStartRef.current = Date.now();
    }
    setAttempts((prev) => prev + 1);
    setStatus('decrypting');
    setErrorMessage('');

    try {
      const plaintext = await attemptWebCryptoDecrypt(keyInput);
      startScrambleAnimation(plaintext);
    } catch {
      setStatus('error');
      setErrorMessage('Invalid key. Open the Clue Box below if you need a hint.');
    }
  };

  const handleReset = () => {
    if (scrambleIntervalRef.current) clearInterval(scrambleIntervalRef.current);
    setStatus('idle');
    setKeyInput('');
    setErrorMessage('');
    setRevealedMessage('');
    setScrambleDisplay(CIPHERTEXT_B64);
    setAttempts(0);
    setSolveSeconds(1);
    solveStartRef.current = null;
  };

  const linkedinUrl =
    PORTFOLIO_DATA.personal.linkedin || 'https://www.linkedin.com/in/lakshan-ganesan-23317524b/';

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
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[540px] rounded-full bg-[radial-gradient(closest-side,rgba(224,109,67,0.10),transparent)] blur-2xl"
      />

      {/* Oversized Editorial Background Typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center overflow-hidden select-none z-0"
      >
        <span className="font-display uppercase leading-[0.82] tracking-tight text-[clamp(84px,18vw,240px)] text-[#F2EFE9]/[0.035] whitespace-nowrap">
          LET&apos;S
        </span>
        <span className="font-display uppercase leading-[0.82] tracking-tight text-[clamp(84px,18vw,240px)] text-[#E06D43]/[0.05] whitespace-nowrap">
          CONNECT.
        </span>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {/* Section Title */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="text-center space-y-2.5 mb-3 lg:px-52"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.24em] text-white/50">
            <span className="h-1.5 w-1.5 rounded-full bg-[#E06D43]" />
            <span>Cryptographic Bounty · AES-256-GCM</span>
          </span>
          <h2 className="font-serif font-normal leading-[1.04] tracking-[-0.03em] text-[clamp(34px,4.6vw,58px)] text-[#F2EFE9]">
            If you crack this,{' '}
            <span className="italic text-[#E06D43]">
              let&apos;s connect.
            </span>
          </h2>

          {/* Interactive iPhone Duo Fold / Unfold Control */}
          <div className="pt-2 flex items-center justify-center gap-3">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsPhoneOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full bg-[#151413] hover:bg-[#1e1c1a] border border-white/[0.14] px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#F2EFE9] shadow-lg transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#E06D43]" />
              <span>{isPhoneOpen ? 'Fold iPhone Duo' : 'Unfold iPhone Duo'}</span>
            </motion.button>
          </div>
        </motion.div>

        {/* ================================================================= */}
        {/* WIDE STAGE: SYMMETRIC PERIMETER ELEMENTS + 3D IPHONE DUO FOLD     */}
        {/* ================================================================= */}
        <div className="relative w-full max-w-7xl mx-auto min-h-[520px] sm:min-h-[560px] flex items-center justify-center">
          {/* LEFT OUTER RAIL (Aligned straight to the iPhone Duo near section border) */}
          <motion.div
            style={{ x: pointerOffset.x * -10, y: pointerOffset.y * -6 }}
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="hidden lg:flex flex-col items-start justify-between h-[430px] absolute left-2 xl:left-4 -top-[98px] z-20"
          >
            {/* 1. Live Key-Entropy Matrix Card */}
            <motion.button
              type="button"
              onClick={() => {
                if (!isPhoneOpen) setIsPhoneOpen(true);
              }}
              whileHover={{ scale: 1.04, x: 4 }}
              whileTap={{ scale: 0.96 }}
              className="flex items-center gap-3 rounded-2xl bg-[#111113]/95 border border-white/[0.1] hover:border-[#E06D43]/40 px-3.5 py-2.5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.85)] transition-colors cursor-pointer text-left"
            >
              <div className="grid grid-cols-3 gap-1 p-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08]" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 w-1.5 rounded-[2px] transition-colors duration-300 ${
                      isTyping
                        ? idx % 2 === 0
                          ? 'bg-[#E06D43]'
                          : 'bg-[#ECE8E1]'
                        : idx === 4 || idx === 0 || idx === 8
                        ? 'bg-[#E06D43]'
                        : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
              <span className="flex flex-col">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2EFE9]">
                  PBKDF2 · 100K
                </span>
                <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-white/45">
                  {isTyping ? 'Deriving Key…' : 'SHA-256 Salt'}
                </span>
              </span>
            </motion.button>

            {/* 2. Kinetic Machined Vault Dial (Pure CSS/HTML interactive asset) */}
            <KineticVaultDial
              status={status}
              isTyping={isTyping}
              onClick={() => {
                if (!isPhoneOpen) setIsPhoneOpen(true);
                setTimeout(() => inputRef.current?.focus(), 180);
              }}
            />

            {/* 3. Interactive 3-Word Clue Progress Pill */}
            <motion.button
              type="button"
              onClick={() => {
                if (!solveStartRef.current) solveStartRef.current = Date.now();
                setShowHint((prev) => !prev);
              }}
              whileHover={{ scale: 1.04, x: 4 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 rounded-2xl bg-[#111113]/95 hover:bg-[#191817] border border-white/[0.12] hover:border-[#E06D43]/45 px-3.5 py-2.5 backdrop-blur-md shadow-[0_18px_36px_rgba(0,0,0,0.85)] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-1" aria-hidden="true">
                {(['proof', 'passion', 'discipline'] as const).map((word) => {
                  const matched = keyInput.toLowerCase().includes(word);
                  return (
                    <span
                      key={word}
                      className={`h-2 w-3.5 rounded-full transition-colors ${
                        matched ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]' : 'bg-[#E06D43]/45'
                      }`}
                    />
                  );
                })}
              </span>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#F2EFE9]">
                {showHint ? 'Hide Clues' : `Clues ${matchedClues}/3`}
              </span>
            </motion.button>
          </motion.div>

          {/* RIGHT OUTER RAIL (Aligned straight to the iPhone Duo near section border) */}
          <motion.div
            style={{ x: pointerOffset.x * 10, y: pointerOffset.y * 6 }}
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="hidden lg:flex flex-col items-end justify-between h-[430px] absolute right-2 xl:right-4 -top-[98px] z-20"
          >
            {/* 1. Live Espresso Bounty Ticket */}
            <motion.div
              whileHover={{ scale: 1.04, x: -4 }}
              className="flex items-center gap-3 rounded-2xl bg-[#111113]/95 border border-white/[0.1] px-3.5 py-2.5 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.85)]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E06D43]/15 border border-[#E06D43]/30">
                <AnimatedCoffeeCup className="w-6 h-6" />
              </span>
              <div className="flex flex-col">
                <span className="inline-flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[#E06D43]">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      status === 'success' ? 'bg-emerald-400' : 'bg-[#E06D43] animate-pulse'
                    }`}
                  />
                  {status === 'success' ? 'Unlocked · Say Hi' : 'Connect · 01'}
                </span>
                <span className="font-serif italic text-[14px] leading-tight text-[#F2EFE9]">
                  Let&apos;s Talk
                </span>
              </div>
            </motion.div>

            {/* 2. Interactive Pixel-LED Mochi Orb */}
            <div>
              <MochiOrb status={status} isTyping={isTyping} pointerOffset={pointerOffset} />
            </div>

            {/* 3. Real-Time Vault Telemetry Pill */}
            <motion.div
              whileHover={{ scale: 1.04, x: -4 }}
              className={`inline-flex items-center gap-2.5 rounded-2xl px-4 py-2.5 backdrop-blur-md shadow-[0_18px_36px_rgba(0,0,0,0.85)] border font-mono text-[10px] font-bold uppercase tracking-[0.14em] transition-colors ${
                status === 'success'
                  ? 'bg-emerald-950/80 border-emerald-400/40 text-emerald-300'
                  : status === 'error'
                  ? 'bg-rose-950/70 border-rose-400/40 text-rose-300'
                  : 'bg-[#111113]/95 border-white/[0.12] text-[#ECE8E1]'
              }`}
            >
              {status === 'success' ? (
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-[#E06D43]" />
              )}
              <span>
                {status === 'success'
                  ? 'Decrypted ✓'
                  : status === 'decrypting'
                  ? 'Verifying…'
                  : status === 'error'
                  ? 'Wrong Key'
                  : isTyping
                  ? 'Key Input…'
                  : 'Vault Locked'}
              </span>
            </motion.div>
          </motion.div>

          {/* ================================================================= */}
          {/* CENTER: 3D APPLE IPHONE DUO FOLD + INNER OLED SCREEN CONSOLE      */}
          {/* ================================================================= */}
          <div className="relative w-full max-w-[840px] h-[520px] sm:h-[560px] flex items-center justify-center">
            {/* Real 3D Animated iPhone Duo Fold GLB */}
            <div
              onClick={() => {
                if (!isPhoneOpen) setIsPhoneOpen(true);
              }}
              className={`absolute inset-0 z-10 ${!isPhoneOpen ? 'cursor-pointer' : ''}`}
            >
              <SceneGate
                className="w-full h-full"
                fallback={
                  <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
                    <div
                      className={`h-[82%] rounded-[34px] border border-white/20 bg-gradient-to-br from-[#1b1a1c] via-[#0f0f12] to-[#0a0a0c] shadow-[0_30px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.12)] transition-[width] duration-500 ${
                        isPhoneOpen ? 'w-[88%] max-w-[470px]' : 'w-[230px]'
                      }`}
                    />
                  </div>
                }
              >
                {({ active }) => <IphoneDuoFoldScene isOpen={isPhoneOpen} active={active} />}
              </SceneGate>
            </div>

            {/* Inner Interactive Screen Content (Seamless Dark OLED Screen UI inside Unfolded Phone) */}
            <AnimatePresence mode="wait">
              {isPhoneOpen ? (
                <motion.div
                  key="unfolded-console"
                  initial={{ opacity: 0, scale: 0.78, rotateX: 12 }}
                  animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                  exit={{ opacity: 0, scale: 0.78, rotateX: -10 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.16 }}
                  className="relative z-20 w-[74%] max-w-[375px] rounded-[18px] bg-[#0B0B0D]/95 border border-white/[0.08] p-3.5 space-y-2 shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
                >
                  {/* Prompt Copy with Inline Visual Chips */}
                  <p className="font-sans text-[13px] sm:text-[13.5px] font-medium leading-[1.38] tracking-[-0.01em] text-[#F5F5F7]">
                    I locked a secret note behind{' '}
                    <span className="inline-flex items-center gap-1 align-middle rounded-lg bg-white/[0.08] border border-white/10 px-2 py-0.5 text-[10.5px] font-mono font-bold text-[#ECE8E1]">
                      <KeyRound className="w-3 h-3" />
                      AES-256
                    </span>
                    . Find the{' '}
                    <span className="inline-flex items-center align-middle rounded-lg bg-[#E06D43] px-2 py-0.5 text-[10.5px] font-mono font-extrabold text-[#140B07]">
                      3 CLUES
                    </span>{' '}
                    on this site, enter <code className="font-mono text-xs text-[#E06D43]">word1-word2-word3</code>, and let&apos;s connect on LinkedIn{' '}
                    <span className="inline-flex items-center align-middle rounded-lg bg-[#2C2C2E] border border-white/10 px-1.5 py-0.5">
                      <AnimatedCoffeeCup className="w-4 h-4" />
                    </span>
                    .
                  </p>

                  {/* Ciphertext Copy Row */}
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-[#0B0B0C] border border-white/[0.07] px-2.5 py-1.5">
                    <span className="font-mono text-[10.5px] text-white/65 truncate select-all">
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

                  {/* Live VAULT_LOG Terminal Telemetry (Reacts to every input) */}
                  <div className="rounded-xl bg-[#070709] border border-white/[0.06] px-3 py-2 font-mono text-[10px] leading-[1.45] space-y-0.5">
                    <div className="text-white/35 uppercase tracking-[0.14em] text-[8.5px]">
                      &gt;_ VAULT_LOG
                    </div>
                    {status === 'success' ? (
                      <>
                        <div className="text-white/55 truncate">
                          $ pbkdf2(sha256, 100k) -&gt; aes-gcm.decrypt ok
                        </div>
                        <div className="text-emerald-400 truncate">
                          &gt; auth tag verified · payload released
                        </div>
                      </>
                    ) : status === 'error' ? (
                      <>
                        <div className="text-rose-400 truncate">
                          &gt; gcm auth tag mismatch · vault locked (#{attempts})
                        </div>
                        <div className="text-white/45 truncate">
                          $ check 3-word order: word1-word2-word3
                        </div>
                      </>
                    ) : status === 'decrypting' || status === 'scrambling' ? (
                      <div className="text-[#E06D43] truncate">
                        $ pbkdf2(sha256, 100k) · verifying auth tag...
                      </div>
                    ) : isTyping || keyInput.length > 0 ? (
                      <div className="text-[#ECE8E1]/75 truncate">
                        $ key buffer [{keyInput.length} chars] · clues {matchedClues}/3 matched
                      </div>
                    ) : (
                      <div className="text-white/45 truncate">
                        &gt; awaiting 3-word passphrase...
                      </div>
                    )}
                  </div>

                  {/* Answer Input or Unlocked Celebration */}
                  {status === 'success' ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-2xl bg-emerald-950/35 border border-emerald-500/40 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>
                            Unlocked in {attempts} {attempts === 1 ? 'try' : 'tries'}
                          </span>
                        </span>
                        <span className="text-white/50">{solveSeconds}s</span>
                      </div>
                      <p className="font-mono text-xs sm:text-[13px] font-semibold text-white">
                        &ldquo;{revealedMessage}&rdquo;
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          voucherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                        }
                        className="w-full py-2 px-3 rounded-full bg-[#ECE8E1] hover:bg-[#E06D43] text-[#080808] font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-center transition-colors cursor-pointer"
                      >
                        Your Voucher Is Printing ↓
                      </button>
                    </motion.div>
                  ) : (
                    <motion.form
                      onSubmit={handleAttemptDecryption}
                      animate={status === 'error' ? { x: [-5, 5, -4, 4, 0] } : { x: 0 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-2"
                    >
                      <div className="flex items-center gap-2 rounded-2xl bg-[#0B0B0C] border border-white/[0.1] focus-within:border-[#E06D43]/70 p-1.5 transition-colors">
                        <input
                          ref={inputRef}
                          type="text"
                          value={keyInput}
                          onFocus={() => {
                            if (!solveStartRef.current) solveStartRef.current = Date.now();
                            setIsTyping(true);
                          }}
                          onBlur={() => setIsTyping(false)}
                          onChange={(e) => {
                            if (!solveStartRef.current) solveStartRef.current = Date.now();
                            setKeyInput(e.target.value);
                            setIsTyping(true);
                            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                            typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 1200);
                            if (status === 'error') setStatus('idle');
                          }}
                          disabled={status === 'decrypting' || status === 'scrambling'}
                          placeholder="Enter answer: word1-word2-word3"
                          className="w-full bg-transparent px-3 py-2 font-mono text-xs text-white placeholder:text-white/35 focus:outline-none"
                        />
                        <motion.button
                          type="submit"
                          disabled={!keyInput.trim() || status === 'decrypting' || status === 'scrambling'}
                          whileTap={{ scale: 0.9 }}
                          aria-label="Attempt decryption"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E06D43] hover:bg-[#eb7d54] disabled:opacity-35 disabled:cursor-not-allowed text-[#080808] shadow-[0_6px_18px_rgba(224,109,67,0.35)] transition-colors cursor-pointer"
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

                  {/* Visible Clue Box Trigger inside Phone */}
                  <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setShowHint((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.07] hover:bg-[#E06D43] hover:text-[#080808] px-3.5 py-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#F2EFE9] transition-colors cursor-pointer"
                    >
                      {showHint ? <Unlock className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-[#E06D43]" />}
                      <span>{showHint ? 'Hide Clue Box' : 'Open Clue Box'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => inputRef.current?.focus()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ECE8E1] hover:bg-[#E06D43] text-[#080808] px-3.5 py-1.5 font-mono text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                    >
                      <KeyRound className="w-3 h-3" />
                      <span>Enter Key</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  key="folded-prompt"
                  type="button"
                  onClick={() => setIsPhoneOpen(true)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-20 mt-auto mb-6 inline-flex items-center gap-2 rounded-full bg-[#151413]/90 backdrop-blur-xl border border-white/[0.16] px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2EFE9] shadow-2xl cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5 text-[#E06D43]" />
                  <span>Tap to Unfold iPhone Duo</span>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ================================================================= */}
        {/* THERMAL PRINTED BOUNTY VOUCHER RECEIPT (EMERGES ON CRACK)         */}
        {/* ================================================================= */}
        <div ref={voucherRef} className="w-full flex justify-center">
          <AnimatePresence>
            {status === 'success' && (
              <BountyVoucherReceipt
                revealedMessage={revealedMessage}
                attempts={Math.max(1, attempts)}
                matchedClues={matchedClues}
                solveSeconds={solveSeconds}
                linkedinUrl={linkedinUrl}
                onReset={handleReset}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Dedicated Visible Clue Box Below the 3D iPhone Duo */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              initial={{ opacity: 0, y: 12, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 8, height: 0 }}
              className="mt-6 w-full max-w-3xl rounded-3xl bg-[#131211] border border-white/[0.12] p-5 sm:p-6 text-xs font-mono text-white/80 space-y-4 overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <span className="text-[#E06D43] font-bold uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Clue Box — Where to find the 3 words
                </span>
                <button
                  type="button"
                  onClick={() => setShowHint(false)}
                  className="text-white/45 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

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
