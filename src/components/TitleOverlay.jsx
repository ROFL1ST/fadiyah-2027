import { useEffect, useRef } from 'react';
import { animate, stagger, text } from 'animejs';
import { HERO_PHOTO } from '../data/memories.js';
import { gsap, spawnPhysicsBurst } from '../utils/gsapSetup.js';
import { BoyCharacter, FadiyahCharacter } from './WorldCharacters.jsx';

export default function TitleOverlay({
  isOpen,
  motionEnabled,
  elapsedDays,
  onStart,
}) {
  const overlayRef = useRef(null);
  const titleRef = useRef(null);
  const subRef = useRef(null);

  useEffect(() => {
    if (!isOpen || !motionEnabled) return undefined;

    let splitter = null;
    const ctx = gsap.context(() => {
      if (titleRef.current) {
        splitter = text.splitText(titleRef.current, { chars: true, words: true });
        animate(splitter.chars, {
          opacity: [0.2, 1],
          translateY: [24, 0],
          duration: 720,
          delay: stagger(26),
          ease: 'outExpo',
        });
      }

      if (subRef.current) {
        gsap.to(subRef.current, {
          duration: 1.05,
          scrambleText: {
            text: '1,5 tahun perjalanan · 21 Desember 2026 · Menuju 2027',
            chars: '0123456789·.',
            speed: 0.6,
          },
          ease: 'none',
        });
      }
    }, overlayRef);

    return () => {
      ctx.revert();
      splitter?.revert?.();
    };
  }, [isOpen, motionEnabled]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const tag = event.target?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        event.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onStart]);

  if (!isOpen) return null;

  const handlePlay = (event) => {
    if (!motionEnabled || !overlayRef.current) {
      onStart();
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    spawnPhysicsBurst(
      document.body,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
      { count: 24, minVelocity: 120, maxVelocity: 320, gravity: 280 }
    );

    gsap.to(overlayRef.current, {
      opacity: 0,
      scale: 1.03,
      duration: 0.5,
      ease: 'power3.inOut',
      onComplete: onStart,
    });
  };

  const dayText =
    elapsedDays === 0
      ? 'Hari pertama kita resmi bersama'
      : `Hari ke-${elapsedDays + 1} sejak 21 Desember 2026`;

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="game-title-heading"
      className="fixed inset-0 z-50 flex items-center justify-center text-porcelain overflow-y-auto px-5 py-8"
      style={{
        background: 'linear-gradient(180deg, #1E4E8C 0%, #102B57 52%, #0B1A33 100%)',
      }}
    >
      {/* Illustrated moon + soft clouds */}
      <svg
        viewBox="0 0 1200 500"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path d="M980 60a42 42 0 1 0 30 70 34 34 0 1 1-30-70Z" fill="#F0C26B" />
        <path d="M90 140h130a22 22 0 0 0 0-44h-5a30 30 0 0 0-56-10 24 24 0 0 0-40 16A18 18 0 0 0 90 140Z" fill="#F5F2EB" />
        <path d="M720 110h110a18 18 0 0 0 0-36h-4a24 24 0 0 0-44-8 20 20 0 0 0-34 12A16 16 0 0 0 720 110Z" fill="#B8CEE8" />
      </svg>

      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-10">
        <div className="md:col-span-6 space-y-5">
          <h1
            id="game-title-heading"
            ref={titleRef}
            className="font-display text-[clamp(2.8rem,6.5vw,5rem)] leading-[0.95] tracking-[-0.025em] text-porcelain font-normal"
          >
            Fadiyah <span className="italic text-gold">Feby</span> Fahira
          </h1>

          <p
            ref={subRef}
            className="text-sm sm:text-base font-semibold text-gold tabular-nums min-h-[1.5rem]"
          >
            1,5 tahun perjalanan · 21 Desember 2026 · Menuju 2027
          </p>

          <p className="text-sm sm:text-base leading-relaxed text-porcelain/90 max-w-[46ch]">
            Petualangan 2D bergaya platformer dari pagi September 2025 hingga malam 21 Desember
            2026 dan tahun baru 2027. Lari, lompat di atas platform, jatuhkan properti lucu,
            dan kumpulkan 15 bintang emas!
          </p>

          <div className="rounded-sm border border-porcelain/25 bg-midnight/85 p-4 space-y-1.5 text-xs sm:text-sm text-mist">
            <p className="font-semibold text-porcelain">Cara Bermain</p>
            <p>
              <strong className="text-gold">A / D atau Scroll</strong> untuk berlari melintasi 5
              level dunia.
            </p>
            <p>
              <strong className="text-gold">W / Space</strong> untuk melompat (bisa lompat ganda!).
            </p>
            <p>
              <strong className="text-gold">E / Klik Bangunan</strong> untuk membuka foto, film,
              Polaroid, dan surat. Di HP, pakai D-Pad, tombol <strong className="text-gold">B</strong> (Lompat), dan <strong className="text-gold">A</strong> (Buka).
            </p>
            <p>
              Bertarung vs Mini Bos &amp; Big Bos: <strong className="text-gold">F / A</strong> Serang, <strong className="text-gold">Shift / L</strong> Tangkis (pantul tepat waktu), <strong className="text-gold">C / R</strong> Hindar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex min-h-11 items-center justify-center rounded-sm bg-gold px-7 py-3 text-sm font-bold text-midnight transition-colors hover:bg-porcelain active:bg-mist"
            >
              Mulai petualangan
            </button>
            <span className="text-xs text-mist tabular-nums">{dayText}</span>
          </div>
        </div>

        {/* Right: Hero photo + Both mini-characters standing on a cobblestone ledge */}
        <div className="md:col-span-6 flex flex-col items-center gap-4">
          <figure className="w-full max-w-md rounded-sm bg-cobalt p-3 border border-porcelain/20 shadow-[0_28px_68px_-24px_rgba(3,9,22,0.9)]">
            <div className="overflow-hidden rounded-[2px] bg-midnight-elevated">
              <img
                src={HERO_PHOTO.src}
                alt={HERO_PHOTO.alt}
                width={HERO_PHOTO.width}
                height={HERO_PHOTO.height}
                fetchPriority="high"
                decoding="sync"
                className="block w-full h-auto aspect-[3/2] object-cover"
                style={{ objectPosition: HERO_PHOTO.objectPosition }}
              />
            </div>
            <figcaption className="mt-2 flex items-baseline justify-between gap-2 text-xs">
              <span className="font-semibold text-gold tabular-nums">Blue Hour · 21.12</span>
              <span className="text-mist">{HERO_PHOTO.dateLabel}</span>
            </figcaption>
          </figure>

          {/* Miniature illustrated stage preview */}
          <div className="w-full max-w-md">
            <div className="flex items-end justify-center gap-10 px-6 -mb-1">
              <BoyCharacter isWalking={false} isAirborne={false} facing={1} className="w-16 h-24" />
              <FadiyahCharacter isReunited={false} className="w-16 h-24" />
            </div>
            <div className="h-5 w-full border-t-4 border-gold bg-midnight shadow-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
