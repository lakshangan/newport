'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock,
  Unlock,
  Terminal,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  ShieldAlert,
  RefreshCw,
  Bot,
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
/*  Animated Black Cryptographic Atmosphere (Rising Hex Embers + Vault Dial)  */
/* -------------------------------------------------------------------------- */
const CipherAtmosphere: React.FC<{
  status: 'idle' | 'decrypting' | 'scrambling' | 'success' | 'error';
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ status, pointerRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = 0;
    let height = 0;

    const tokens = ['01', '10', 'A2', 'F9', '0x', '7C', 'E4', '##', '::'];
    const particles = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.014 + Math.random() * 0.022,
      size: 9 + (i % 3) * 1.5,
      alpha: 0.1 + Math.random() * 0.22,
      token: tokens[i % tokens.length],
      phase: Math.random() * Math.PI * 2,
      accent: i % 3 === 0,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const draw = (now: number) => {
      const t = reduced ? 0 : now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const px = pointerRef.current.x;
      const py = pointerRef.current.y;

      for (const p of particles) {
        const yNorm = ((p.y - t * p.speed) % 1 + 1) % 1;
        const xPos = p.x * width + Math.sin(t * 0.7 + p.phase) * 14;
        const yPos = yNorm * height;

        // Soft fade near top & bottom edges
        const edgeFade = Math.sin(yNorm * Math.PI);
        let boost = 0;
        if (px > 0 && py > 0) {
          const dist = Math.hypot(xPos - px, yPos - py);
          if (dist < 160) boost = (1 - dist / 160) * 0.45;
        }

        const finalAlpha = Math.min(0.75, (p.alpha + boost) * edgeFade);
        if (finalAlpha <= 0.01) continue;

        ctx.font = `500 ${p.size}px "JetBrains Mono", ui-monospace, monospace`;
        ctx.fillStyle =
          statusRef.current === 'success'
            ? '#34D399'
            : p.accent || boost > 0.12
            ? '#E06D43'
            : '#F2EFE9';
        ctx.globalAlpha = finalAlpha;
        ctx.fillText(p.token, xPos, yPos);
      }

      ctx.globalAlpha = 1;
      if (!reduced) rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [pointerRef]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Subtle calibrated dot matrix with radial edge fade */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.075)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_82%)]" />

      {/* Warm terracotta core + subtle indigo rim depth */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[480px] rounded-full bg-[radial-gradient(closest-side,rgba(224,109,67,0.14),rgba(199,91,50,0.04)_52%,transparent)] blur-2xl" />
      <div className="absolute top-[18%] left-[12%] w-[360px] h-[360px] rounded-full bg-[radial-gradient(closest-side,rgba(96,165,250,0.07),transparent)] blur-2xl" />

      {/* Rotating Cryptographic Vault Dial Rings */}
      <motion.svg
        viewBox="0 0 600 600"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] sm:w-[760px] sm:h-[760px] opacity-[0.12]"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="300"
          cy="300"
          r="280"
          fill="none"
          stroke="#F2EFE9"
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <circle
          cx="300"
          cy="300"
          r="225"
          fill="none"
          stroke="#E06D43"
          strokeWidth="1.2"
          strokeDasharray="28 14 6 14"
        />
      </motion.svg>

      <motion.svg
        viewBox="0 0 600 600"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[460px] h-[460px] sm:w-[540px] sm:h-[540px] opacity-[0.09]"
        animate={{ rotate: -360 }}
        transition={{ duration: 65, repeat: Infinity, ease: 'linear' }}
      >
        <circle
          cx="300"
          cy="300"
          r="250"
          fill="none"
          stroke="#F2EFE9"
          strokeWidth="1"
          strokeDasharray="2 16"
        />
      </motion.svg>

      {/* Live Rising Hex/Binary Embers */}
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* Top & Bottom Edge Fade to #000000 */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#000000] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#000000] to-transparent" />
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Dasai-Style Glossy Pixel-LED Mochi Orb                                    */
/* -------------------------------------------------------------------------- */
// 5x7 pixel eye mask (1 = lit LED, 2 = subtle inner pupil dim, 0 = off)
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

  // Natural periodic blink
  useEffect(() => {
    const interval = setInterval(() => {
      setBlinking(true);
      setTimeout(() => setBlinking(false), 150);
    }, 3800);
    return () => clearInterval(interval);
  }, []);

  const eyeX = isTyping ? 2 : Math.max(-5.5, Math.min(5.5, pointerOffset.x * 5.5));
  const eyeY = isTyping ? 4 : Math.max(-4, Math.min(4, pointerOffset.y * 4));

  const renderPixelEye = (offsetX: number, matrix: number[][], color: string, glow: string) => (
    <g transform={`translate(${offsetX}, 35)`} filter={`drop-shadow(0 0 4px ${glow})`}>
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
              opacity={cell === 2 ? 0.55 : 0.98}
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
  const ledGlow =
    status === 'error'
      ? 'rgba(248,113,113,0.75)'
      : status === 'success'
      ? 'rgba(52,211,153,0.75)'
      : 'rgba(147,197,253,0.75)';

  return (
    <motion.button
      type="button"
      onClick={() => {
        setWink(true);
        setTimeout(() => setWink(false), 650);
      }}
      whileHover={{ scale: 1.09, rotate: 4 }}
      whileTap={{ scale: 0.9, scaleY: 0.86 }}
      animate={
        status === 'error'
          ? { x: [-5, 5, -4, 4, 0], rotate: [0, -6, 6, 0] }
          : status === 'success'
          ? { y: [0, -10, 0], rotate: [0, 5, -5, 0] }
          : { y: [0, -6, 0] }
      }
      transition={
        status === 'idle'
          ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.5, ease: 'easeOut' }
      }
      title="Mochi Cipher Orb — click to wink"
      aria-label="Mochi Cipher Orb"
      className="relative cursor-pointer focus:outline-none select-none"
    >
      <div className="absolute -inset-2 rounded-full bg-sky-400/15 blur-xl opacity-75 pointer-events-none" />
      <svg width="96" height="96" viewBox="0 0 110 110" fill="none" className="relative drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]">
        <defs>
          <radialGradient id="mochiVisorBg" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#121C2D" />
            <stop offset="65%" stopColor="#070B13" />
            <stop offset="100%" stopColor="#030508" />
          </radialGradient>
          <linearGradient id="mochiGloss" x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        {/* Outer dark espresso casing */}
        <circle cx="55" cy="55" r="52" fill="#1C1410" />
        {/* Crisp light metallic bezel ring */}
        <circle cx="55" cy="55" r="48.5" fill="none" stroke="#E8E3DC" strokeWidth="2.6" />
        {/* Deep glossy obsidian-navy visor */}
        <circle cx="55" cy="55" r="46" fill="url(#mochiVisorBg)" />

        {/* Top curved glass reflection */}
        <ellipse cx="55" cy="24" rx="28" ry="11" fill="url(#mochiGloss)" />

        {/* Pixel-Matrix Eyes */}
        <g transform={`translate(${eyeX}, ${eyeY})`}>
          {renderPixelEye(27, leftMatrix, ledColor, ledGlow)}
          {renderPixelEye(59, rightMatrix, ledColor, ledGlow)}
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
  const pointerRef = useRef({ x: -1, y: -1 });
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
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    pointerRef.current = { x, y };
    const nx = (x / Math.max(1, r.width) - 0.5) * 2;
    const ny = (y / Math.max(1, r.height) - 0.5) * 2;
    setPointerOffset({ x: nx, y: ny });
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

  const handleAttemptDecryption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim() || status === 'decrypting' || status === 'scrambling') return;

    setStatus('decrypting');
    setErrorMessage('');

    try {
      const plaintext = await attemptWebCryptoDecrypt(keyInput);
      startScrambleAnimation(plaintext);
    } catch {
      setStatus('error');
      setErrorMessage('Invalid key. Keep exploring the portfolio to find all 3 clues.');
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
      onMouseLeave={() => {
        pointerRef.current = { x: -1, y: -1 };
        setPointerOffset({ x: 0, y: 0 });
      }}
      className="relative py-28 sm:py-36 bg-[#000000] border-t border-white/[0.08] overflow-hidden select-none scroll-mt-24"
    >
      <CipherAtmosphere status={status} pointerRef={pointerRef} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6">
        <div className="relative lg:min-h-[600px] flex flex-col items-center justify-center">
          {/* 1. Top-Left: Mochi Pixel-LED Orb + Vault Spec Sticker */}
          <motion.div
            initial={{ opacity: 0, x: -32, y: -16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.05 }}
            style={{
              x: pointerOffset.x * -16,
              y: pointerOffset.y * -12,
            }}
            className="hidden lg:flex items-center gap-3.5 absolute top-2 left-6 z-20"
          >
            <MochiOrb status={status} isTyping={isTyping} pointerOffset={pointerOffset} />
            <motion.div
              animate={{ y: [0, -5, 0], rotate: [-4, -2.5, -4] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.07, rotate: 0, y: -4 }}
              className="rounded-2xl bg-[#ECE8E1] text-[#141312] px-4 py-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)] max-w-[190px] cursor-default"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-black/45 block">
                Vault Spec
              </span>
              <span className="font-serif italic text-[15px] leading-tight block font-medium">
                AES-256-GCM
              </span>
              <span className="font-mono text-[10px] text-black/55 block mt-0.5">
                100K PBKDF2 rounds
              </span>
            </motion.div>
          </motion.div>

          {/* 2. Top-Center Accent Sticker Pill */}
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.85 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.14 }}
            style={{
              x: pointerOffset.x * 12,
              y: pointerOffset.y * -14,
            }}
            className="hidden lg:block absolute top-0 left-[41%] z-20"
          >
            <motion.div
              animate={{ y: [0, -7, 0], rotate: [-2.5, -0.5, -2.5] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.08, rotate: 1 }}
              className="flex items-center gap-2 rounded-2xl bg-[#E06D43] text-[#140B07] px-4 py-2 shadow-[0_14px_32px_-8px_rgba(224,109,67,0.55)] cursor-default"
            >
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span className="font-serif italic font-semibold text-sm">
                {status === 'success' ? 'Cipher cracked!' : '3 clues hidden!'}
              </span>
            </motion.div>
          </motion.div>

          {/* 3. Top-Right: Interactive Copy Ciphertext Sticker Card */}
          <motion.div
            initial={{ opacity: 0, x: 32, y: -16 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
            style={{
              x: pointerOffset.x * 18,
              y: pointerOffset.y * -12,
            }}
            className="hidden lg:block absolute top-4 right-6 z-20 w-64"
          >
            <motion.div
              animate={{ y: [0, 5, 0], rotate: [4, 2.5, 4] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              whileHover={{ scale: 1.05, rotate: 0, y: -4 }}
              className="rounded-2xl bg-[#11100F] border border-white/[0.14] p-3.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.95)]"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-white/45">
                  Encrypted Payload
                </span>
                <motion.button
                  type="button"
                  onClick={handleCopyPayload}
                  whileTap={{ scale: 0.9 }}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] hover:bg-[#E06D43] hover:text-[#080808] px-2.5 py-0.5 font-mono text-[10px] text-white/85 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </motion.button>
              </div>
              <p className="font-mono text-[10.5px] text-white/75 truncate select-all bg-[#000000] rounded-lg px-2.5 py-1.5 border border-white/[0.08]">
                &gt; {scrambleDisplay}
              </p>
            </motion.div>
          </motion.div>

          {/* 4. Left-Middle: Clue Hunt Scrapbook Card */}
          <motion.div
            initial={{ opacity: 0, x: -36, y: 12 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.18 }}
            style={{
              x: pointerOffset.x * -14,
              y: pointerOffset.y * 10,
            }}
            className="hidden lg:block absolute top-[44%] left-4 z-20 w-56"
          >
            <motion.div
              animate={{ y: [0, 6, 0], rotate: [-4, -2.5, -4] }}
              transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              whileHover={{ scale: 1.05, rotate: 0, y: -4 }}
              className="rounded-2xl bg-[#11100F] border border-white/[0.12] p-4 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.95)] cursor-default"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#E06D43] block mb-1">
                Clue Hunt
              </span>
              <p className="font-serif italic text-[14px] text-[#F2EFE9] leading-snug">
                Spot the 3 subtle words shimmering across the portfolio.
              </p>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.08] pt-2">
                <div className="flex -space-x-1.5">
                  {['01', '02', '03'].map((n) => (
                    <span
                      key={n}
                      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#ECE8E1] text-[#141312] font-mono text-[8.5px] font-bold ring-2 ring-[#11100F]"
                    >
                      {n}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[9.5px] text-white/45">
                  {status === 'success' ? 'Verified ✓' : 'Word1-2-3'}
                </span>
              </div>
            </motion.div>
          </motion.div>

          {/* 5. Right-Middle: Animated Paper Plane Doodle + Bounty Pill */}
          <motion.div
            initial={{ opacity: 0, x: 36, y: 12 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.22 }}
            style={{
              x: pointerOffset.x * 14,
              y: pointerOffset.y * 12,
            }}
            className="hidden lg:flex flex-col items-end gap-3 absolute top-[46%] right-8 z-20"
          >
            <motion.svg
              width="74"
              height="44"
              viewBox="0 0 80 48"
              fill="none"
              className="text-[#E06D43]/85"
              animate={{ x: [0, 4, 0], y: [0, -4, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <motion.path
                d="M4 40 C22 42, 34 24, 48 16"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
                animate={{ strokeDashoffset: [0, -16] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              />
              <path
                d="M74 6 L48 18 L58 24 L74 6 Z M58 24 L56 34 L63 26"
                stroke="#F2EFE9"
                strokeWidth="1.6"
                strokeLinejoin="round"
                fill="rgba(224,109,67,0.22)"
              />
            </motion.svg>
            <motion.div
              animate={{ y: [0, -5, 0], rotate: [3, 1.5, 3] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              whileHover={{ scale: 1.07, rotate: 0 }}
              className="rounded-2xl bg-[#ECE8E1] text-[#141312] px-4 py-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.85)] cursor-default"
            >
              <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-black/45 block">
                Reward
              </span>
              <span className="font-serif italic text-[15px] font-medium flex items-center gap-1.5">
                <span>Free Coffee</span>
                <AnimatedCoffeeCup className="w-4 h-4 inline-block" />
              </span>
            </motion.div>
          </motion.div>

          {/* 6. Bottom-Left: Web Crypto Verified Tag */}
          <motion.div
            initial={{ opacity: 0, y: 24, x: -20 }}
            whileInView={{ opacity: 1, y: 0, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.26 }}
            style={{
              x: pointerOffset.x * -12,
              y: pointerOffset.y * 14,
            }}
            className="hidden lg:block absolute bottom-4 left-12 z-20"
          >
            <motion.div
              animate={{ y: [0, -4, 0], rotate: [-3, -1.5, -3] }}
              transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut' }}
              whileHover={{ scale: 1.06, rotate: 0 }}
              className="flex items-center gap-2.5 rounded-full bg-[#11100F] border border-white/[0.12] px-4 py-2 shadow-xl cursor-default"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'success' ? 'bg-emerald-400' : 'bg-[#E06D43] animate-pulse'
                }`}
              />
              <span className="font-mono text-[10.5px] text-white/75">
                {status === 'success' ? 'AES-GCM Tag Verified' : 'Client-Side Web Crypto'}
              </span>
            </motion.div>
          </motion.div>

          {/* 7. Bottom-Right: Mini Entropy Wave Sticker */}
          <motion.div
            initial={{ opacity: 0, y: 24, x: 20 }}
            whileInView={{ opacity: 1, y: 0, x: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.3 }}
            style={{
              x: pointerOffset.x * 16,
              y: pointerOffset.y * 14,
            }}
            className="hidden lg:block absolute bottom-2 right-12 z-20 w-48"
          >
            <motion.div
              animate={{ y: [0, 5, 0], rotate: [2, 3.5, 2] }}
              transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
              whileHover={{ scale: 1.06, rotate: 0 }}
              className="rounded-2xl bg-[#11100F] border border-white/[0.12] p-3.5 shadow-xl cursor-default"
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                  Entropy
                </span>
                <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-[#E06D43]/20 text-[#E06D43]">
                  256-BIT
                </span>
              </div>
              <svg viewBox="0 0 140 34" className="w-full h-7 overflow-visible">
                <motion.path
                  d="M2 26 Q 24 28, 38 14 T 74 16 T 112 8 T 138 14"
                  fill="none"
                  stroke="#E06D43"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0.2, opacity: 0.4 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: 'easeOut' }}
                />
              </svg>
            </motion.div>
          </motion.div>

          {/* ================================================================= */}
          {/* CENTERPIECE: EDITORIAL HEADLINE + INPUT + CLUE GUIDE              */}
          {/* ================================================================= */}
          <div className="relative z-30 max-w-xl w-full mx-auto text-center space-y-7 py-6 lg:py-16">
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="space-y-3"
            >
              <div className="lg:hidden flex justify-center pb-1">
                <MochiOrb status={status} isTyping={isTyping} pointerOffset={pointerOffset} />
              </div>

              <h2 className="font-serif text-4xl sm:text-5xl lg:text-[58px] leading-[1.06] tracking-[-0.02em] text-[#F2EFE9]">
                If you crack this, <br className="hidden sm:inline" />
                <motion.span
                  whileHover={{ scale: 1.04, rotate: 0 }}
                  className="relative inline-block px-2.5 py-0.5 mx-1"
                >
                  <motion.span
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 -rotate-1 origin-left rounded-xl bg-[#E06D43] shadow-[0_10px_30px_-8px_rgba(224,109,67,0.65)]"
                  />
                  <span className="relative italic font-medium text-[#0E0B09]">coffee&apos;s on me</span>
                </motion.span>
                <AnimatedCoffeeCup className="w-10 h-10 sm:w-12 sm:h-12 inline-block shrink-0 ml-1 -mt-2" />
              </h2>

              <p className="text-sm sm:text-[15px] text-white/60 max-w-md mx-auto font-sans leading-relaxed">
                A secret note is locked behind real AES-256-GCM encryption. Piece together the 3 clues hidden across
                my portfolio to unlock it.
              </p>
            </motion.div>

            {/* Mobile-only Compact Payload Copy Row */}
            <div className="lg:hidden flex items-center justify-between gap-2 rounded-2xl bg-[#11100F] border border-white/[0.1] px-3.5 py-2.5 text-left">
              <span className="font-mono text-[11px] text-white/70 truncate select-all">
                &gt; {scrambleDisplay}
              </span>
              <button
                type="button"
                onClick={handleCopyPayload}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-1 font-mono text-[10px] text-white/85"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-[#E06D43]" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {status === 'success' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                className="rounded-3xl bg-[#0D1310] border border-emerald-500/35 p-6 text-left space-y-4 shadow-[0_24px_60px_-15px_rgba(16,185,129,0.25)]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    Cipher Cracked &bull; Coffee Unlocked
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-white/60 hover:text-white cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Reset
                  </button>
                </div>

                <p className="font-mono text-base sm:text-lg font-semibold text-[#F2EFE9]">
                  &ldquo;{revealedMessage}&rdquo;
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
                  <span className="text-xs text-white/60">Send me your breakdown to claim it!</span>
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#ECE8E1] hover:bg-[#E06D43] text-[#080808] font-mono text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    <span>Claim Coffee</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </motion.div>
            ) : (
              <motion.form
                onSubmit={handleAttemptDecryption}
                animate={status === 'error' ? { x: [-6, 6, -4, 4, -2, 2, 0] } : { x: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-2.5"
              >
                <div className="flex items-center rounded-full bg-[#11100F] border border-white/[0.15] focus-within:border-[#E06D43] transition-colors p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)]">
                  <div className="pl-3.5 pr-2 text-[#E06D43] flex items-center shrink-0">
                    <Terminal className="w-4 h-4" />
                  </div>
                  <input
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
                    placeholder="Enter 3-word key (e.g. word1-word2-word3)"
                    className="w-full bg-transparent px-1 py-2 font-mono text-xs sm:text-sm text-[#F2EFE9] placeholder:text-white/35 focus:outline-none"
                  />
                  <motion.button
                    type="submit"
                    disabled={!keyInput.trim() || status === 'decrypting' || status === 'scrambling'}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    className="px-5 py-2.5 rounded-full bg-[#ECE8E1] hover:bg-[#E06D43] disabled:opacity-35 disabled:cursor-not-allowed text-[#080808] font-mono text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    {status === 'decrypting' || status === 'scrambling' ? (
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-[#080808] border-t-transparent animate-spin" />
                    ) : (
                      <>
                        <span>Decrypt</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </motion.button>
                </div>

                {status === 'error' && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs font-mono text-rose-400 flex items-center justify-center gap-1.5"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    <span>{errorMessage}</span>
                  </motion.p>
                )}
              </motion.form>
            )}

            <div className="pt-1 flex flex-col items-center gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  if (!isHintEligible) {
                    setShowLockedMessage(true);
                    setTimeout(() => setShowLockedMessage(false), 4500);
                    return;
                  }
                  setShowHint(!showHint);
                }}
                className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 hover:text-[#E06D43] transition-colors cursor-pointer"
              >
                {!isHintEligible ? (
                  <>
                    <Lock className="w-3 h-3 text-[#E06D43]" />
                    <span>Clue Guide unlocks in {formatTime(timeLeft)}</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3 text-emerald-400" />
                    <span className="underline underline-offset-4 decoration-[#E06D43]">
                      {showHint ? 'Hide Clue Guide' : 'Open Clue Guide'}
                    </span>
                  </>
                )}
              </motion.button>

              {!isHintEligible && showLockedMessage && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-[11px] font-sans text-[#F2EFE9]/80 bg-[#11100F] border border-[#E06D43]/35 px-4 py-2 rounded-2xl max-w-sm leading-relaxed"
                >
                  Explore the portfolio to spot the 3 subtle clue words. Guide unlocks after 5 minutes on the site (
                  {formatTime(timeLeft)} left).
                </motion.div>
              )}
            </div>

            <AnimatePresence>
              {showHint && isHintEligible && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="rounded-3xl bg-[#11100F] border border-white/[0.1] p-5 text-left text-xs font-mono text-white/80 space-y-4 overflow-hidden shadow-2xl"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#000000] border border-white/[0.07] space-y-1.5">
                      <span className="text-[10px] text-[#E06D43] uppercase block">01 · Words</span>
                      <p className="text-[11px] text-white/75 font-sans">GenProof &rarr; <code className="text-[#E06D43]">PROOF</code></p>
                      <p className="text-[11px] text-white/75 font-sans">Hackathons &rarr; <code className="text-[#E06D43]">PASSION</code></p>
                      <p className="text-[11px] text-white/75 font-sans">Silambam &rarr; <code className="text-[#E06D43]">DISCIPLINE</code></p>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#000000] border border-white/[0.07] space-y-1.5">
                      <span className="text-[10px] text-[#E06D43] uppercase block">02 · Format</span>
                      <div className="p-2 rounded-lg bg-[#11100F] border border-[#E06D43]/30 text-[10.5px] text-[#E06D43] text-center select-all">
                        PROOF-PASSION-DISCIPLINE
                      </div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-[#000000] border border-white/[0.07] space-y-2">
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
                          className="flex-1 py-1.5 rounded-full bg-[#E06D43] text-[#080808] font-bold text-[10px] cursor-pointer"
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
                        className="rounded-xl bg-[#000000] border border-white/[0.08] p-3.5 font-mono text-[10.5px] text-white/75 whitespace-pre-wrap select-all max-h-44 overflow-y-auto"
                      >
                        {AI_SOLVER_PROMPT}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DecryptChallengeSection;
