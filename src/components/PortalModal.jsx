import { useEffect, useRef, useState } from 'react';
import { animate, createTimeline, spring, stagger, svg } from 'animejs';
import { Draggable, gsap, spawnPhysicsBurst } from '../utils/gsapSetup.js';
import {
  BOOKSTORE_PHOTO,
  CAFE_PHOTO,
  CINEMA_SCREEN_PHOTO,
  CINEMA_TICKET_PHOTO,
  JAKARTA_WINDOW_PHOTOS,
  LETTER_META,
  LETTER_PARAGRAPHS,
  MIRROR_PHOTO,
  POTTERY_VIDEO,
  STUDIO_FOUR_FRAMES,
} from '../data/memories.js';
import { getTimeBreakdown, padTwo } from '../utils/countdown.js';
import { validateWishText } from '../utils/storyState.js';
import {
  AlertIcon,
  CameraIcon,
  CheckIcon,
  CloseIcon,
  GridIcon,
  LanternIcon,
  RefreshIcon,
  TicketIcon,
  TrashIcon,
} from './Icons.jsx';

const INITIAL_POLAROID_OFFSETS = [
  { x: 18, y: 44, r: -5 },
  { x: 196, y: 50, r: 4 },
  { x: 38, y: 196, r: 3 },
  { x: 224, y: 192, r: -4 },
];

export default function PortalModal({
  zoneId,
  motionEnabled,
  timeState,
  wishes,
  videoSrc,
  onClose,
  onMarkVisited,
  onOpenArchive,
  onAddWish,
  onRemoveWish,
}) {
  const closeBtnRef = useRef(null);
  const activeVideoSrc = videoSrc || POTTERY_VIDEO.src;

  // Level 1: Lens focus state
  const [focusLevel, setFocusLevel] = useState(35);
  const focusLocked = focusLevel >= 92;

  // Level 2: Draggable Polaroids
  const [shotsTaken, setShotsTaken] = useState(1);
  const flashRef = useRef(null);
  const polaroidBoardRef = useRef(null);

  // Level 3: Ticket tear cinema
  const [ticketTorn, setTicketTorn] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const ticketStubRef = useRef(null);

  // Level 4: Jakarta cyanotype toggle
  const [jakartaCyanotype, setJakartaCyanotype] = useState(false);

  // Level 5 Finale: Two-tab (Surat 21.12 + Tahun Baru 2027)
  const [finaleTab, setFinaleTab] = useState('letter');
  const [letterOpen, setLetterOpen] = useState(false);
  const sealRef = useRef(null);
  const letterRef = useRef(null);
  const [wishText, setWishText] = useState('');
  const [wishError, setWishError] = useState('');
  const [wishNotice, setWishNotice] = useState('');
  const [liveTime, setLiveTime] = useState(() => timeState || getTimeBreakdown());

  // Tick the 1s New Year countdown ONLY while Level 5 Finale modal is open!
  useEffect(() => {
    if (zoneId !== 'des-2026') return undefined;
    setLiveTime(getTimeBreakdown());
    const id = window.setInterval(() => setLiveTime(getTimeBreakdown()), 1000);
    return () => window.clearInterval(id);
  }, [zoneId]);

  useEffect(() => {
    if (!zoneId) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [zoneId, onClose]);

  useEffect(() => {
    if (zoneId !== 'okt-2025' || !polaroidBoardRef.current) return undefined;
    const cards = polaroidBoardRef.current.querySelectorAll('.draggable-polaroid');
    if (cards.length === 0) return undefined;

    const instances = Draggable.create(cards, {
      type: 'x,y',
      bounds: polaroidBoardRef.current,
      inertia: motionEnabled,
      edgeResistance: 0.75,
      onPress() {
        gsap.to(this.target, { zIndex: 30, scale: 1.06, duration: 0.16 });
      },
      onRelease() {
        gsap.to(this.target, { scale: 1, duration: 0.25, ease: 'power2.out' });
      },
    });
    return () => instances.forEach((d) => d.kill());
  }, [zoneId, shotsTaken, motionEnabled]);

  useEffect(() => {
    if (zoneId === 'sep-2025' && focusLocked) onMarkVisited('sep-2025');
    if (zoneId === 'okt-2025' && shotsTaken >= 4) onMarkVisited('okt-2025');
    if (zoneId === 'mar-2026') onMarkVisited('mar-2026');
  }, [zoneId, focusLocked, shotsTaken, onMarkVisited]);

  if (!zoneId) return null;

  const { elapsedSinceAnniversary, isNewYear, untilNewYear2027 } =
    zoneId === 'des-2026' ? liveTime : timeState || getTimeBreakdown();

  const burstCenter = () => {
    if (!motionEnabled) return;
    spawnPhysicsBurst(document.body, window.innerWidth / 2, window.innerHeight / 2, {
      count: 26,
      minVelocity: 110,
      maxVelocity: 320,
      gravity: 280,
    });
  };

  const handleLockFocus = () => {
    setFocusLevel(100);
    onMarkVisited('sep-2025');
    burstCenter();
  };

  const handleShutter = () => {
    if (shotsTaken >= 4) return;
    const next = shotsTaken + 1;
    setShotsTaken(next);
    if (motionEnabled && flashRef.current) {
      animate(flashRef.current, { opacity: [0.85, 0], duration: 360, ease: 'outExpo' });
    }
    if (next >= 4) {
      onMarkVisited('okt-2025');
      burstCenter();
    }
  };

  const handleTidyPolaroids = () => {
    if (!polaroidBoardRef.current) return;
    const cards = polaroidBoardRef.current.querySelectorAll('.draggable-polaroid');
    cards.forEach((card, idx) => {
      const target = INITIAL_POLAROID_OFFSETS[idx] || { r: 0 };
      gsap.to(card, {
        x: 0,
        y: 0,
        rotation: target.r,
        duration: motionEnabled ? 0.45 : 0,
        ease: 'power3.out',
      });
    });
  };

  const handleTearTicket = () => {
    if (ticketTorn) {
      setTicketTorn(false);
      return;
    }
    onMarkVisited('des-2025');
    if (!motionEnabled || !ticketStubRef.current) {
      setTicketTorn(true);
      return;
    }
    const rect = ticketStubRef.current.getBoundingClientRect();
    spawnPhysicsBurst(document.body, rect.left + rect.width / 2, rect.top + rect.height / 2, {
      count: 18,
      colors: ['#F5F2EB', '#F0C26B', '#B8CEE8'],
      minVelocity: 70,
      maxVelocity: 210,
      gravity: 340,
    });
    createTimeline({
      defaults: { ease: 'outExpo' },
      onComplete: () => setTicketTorn(true),
    }).add(ticketStubRef.current, {
      translateX: [0, 28],
      rotate: [0, 7],
      opacity: [1, 0.2],
      duration: 360,
    });
  };

  const handleOpenLetter = () => {
    onMarkVisited('des-2026');
    burstCenter();
    if (!motionEnabled) {
      setLetterOpen(true);
      return;
    }
    const tl = createTimeline({
      defaults: { ease: 'outExpo' },
      onComplete: () => {
        setLetterOpen(true);
        window.requestAnimationFrame(() => {
          if (!letterRef.current) return;
          const lines = letterRef.current.querySelectorAll('.anim-letter-line');
          createTimeline({ defaults: { ease: 'outExpo' } })
            .add(letterRef.current, { opacity: [0.35, 1], translateY: [20, 0], duration: 480 })
            .add(lines, { opacity: [0.3, 1], translateY: [10, 0], duration: 380, delay: stagger(65) }, 80);
        });
      },
    });
    if (sealRef.current) {
      const ring = sealRef.current.querySelector('.anim-seal-ring');
      if (ring) {
        const [d] = svg.createDrawable(ring);
        tl.add(d, { draw: ['0 0', '0 1'], duration: 320 }, 0);
      }
      tl.add(sealRef.current, { scale: [1, 1.18, 0.9], duration: 360, ease: spring({ bounce: 0.45, duration: 360 }) }, 0);
    }
  };

  const handleWishSubmit = (event) => {
    event.preventDefault();
    const res = validateWishText(wishText);
    if (!res.ok) {
      setWishNotice('');
      setWishError(res.error);
      return;
    }
    onAddWish(res.text);
    onMarkVisited('des-2026');
    setWishText('');
    setWishError('');
    setWishNotice('Lentera harapan berhasil dilepaskan dan disimpan di perangkat ini.');
    burstCenter();
  };

  const titles = {
    'sep-2025': 'Level 1 · Taman Kaca & Kafe (Sep 2025)',
    'okt-2025': 'Level 2 · Toko Buku & Bilik Foto (Okt 2025)',
    'des-2025': 'Level 3 · Bioskop Malam (3 Des 2025)',
    'mar-2026': 'Level 4 · Pottery & Jakarta Malam',
    'des-2026': 'Level 5 · 21 Desember 2026 & Tahun Baru 2027',
  };

  const blurPx = ((100 - focusLevel) / 100) * 6;
  const focusFilter = focusLocked
    ? 'none'
    : `blur(${blurPx.toFixed(1)}px) saturate(${(0.25 + (focusLevel / 100) * 0.75).toFixed(2)})`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={titles[zoneId] || 'Kenangan'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/90 p-3 sm:p-6 overflow-y-auto"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-5xl max-h-[92dvh] overflow-y-auto rounded-sm border border-gold/40 bg-midnight-elevated text-porcelain shadow-[0_32px_70px_-20px_rgba(3,9,22,0.95)]">
        <div ref={flashRef} className="pointer-events-none absolute inset-0 z-40 bg-[#fffdf8] opacity-0" aria-hidden="true" />

        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-porcelain/15 bg-midnight px-5 py-3.5 sm:px-6">
          <h2 className="font-display text-xl sm:text-2xl text-porcelain truncate">
            {titles[zoneId]}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Kembali ke permainan"
            onClick={onClose}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-porcelain/30 px-3 py-2 text-xs sm:text-sm font-medium text-porcelain hover:border-gold hover:text-gold shrink-0"
          >
            <CloseIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Kembali</span>
          </button>
        </div>

        <div className="p-5 sm:p-7">
          {zoneId === 'sep-2025' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5 space-y-4">
                <p className="text-sm sm:text-base text-mist leading-relaxed">
                  Putar cincin fokus hingga tajam untuk membuka warna asli foto cermin dan kue keju
                  kita di awal September 2025.
                </p>
                <div className="rounded-sm border border-porcelain/20 bg-midnight p-4 space-y-3">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="lens-focus-slider" className="font-medium text-porcelain">
                      Cincin fokus kamera
                    </label>
                    <span className="font-semibold text-gold tabular-nums">
                      {focusLocked ? 'Terkunci · 100%' : `${focusLevel}%`}
                    </span>
                  </div>
                  <input
                    id="lens-focus-slider"
                    type="range"
                    min="0"
                    max="100"
                    value={focusLevel}
                    onChange={(e) => setFocusLevel(Number(e.target.value))}
                    className="lens-slider w-full"
                  />
                  {focusLocked ? (
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                      <CheckIcon className="h-4 w-4" />
                      <span>Fokus terkunci. Warna asli September 2025 terbuka!</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={handleLockFocus}
                      className="min-h-11 rounded-sm bg-gold px-4 py-2 text-sm font-semibold text-midnight hover:bg-porcelain"
                    >
                      Kunci fokus
                    </button>
                  )}
                </div>
              </div>
              <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <figure className="rounded-sm border border-porcelain/20 bg-midnight p-2.5">
                  <img
                    src={MIRROR_PHOTO.src}
                    alt={MIRROR_PHOTO.alt}
                    width={MIRROR_PHOTO.width}
                    height={MIRROR_PHOTO.height}
                    className="block w-full aspect-[3/4] object-cover transition-[filter] duration-200"
                    style={{ objectPosition: MIRROR_PHOTO.objectPosition, filter: focusFilter }}
                  />
                  <figcaption className="mt-2 text-xs text-mist tabular-nums">
                    {MIRROR_PHOTO.dateLabel} · Pantulan kaca
                  </figcaption>
                </figure>
                <figure className="rounded-sm border border-gold/40 bg-midnight p-2.5">
                  <img
                    src={CAFE_PHOTO.src}
                    alt={CAFE_PHOTO.alt}
                    width={CAFE_PHOTO.width}
                    height={CAFE_PHOTO.height}
                    className="block w-full aspect-[16/9] object-cover transition-[filter] duration-200"
                    style={{ objectPosition: CAFE_PHOTO.objectPosition, filter: focusFilter }}
                  />
                  <figcaption className="mt-2 text-xs text-mist tabular-nums">
                    {CAFE_PHOTO.dateLabel} · Kue keju kafe
                  </figcaption>
                </figure>
              </div>
            </div>
          )}

          {zoneId === 'okt-2025' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5 space-y-4">
                <figure className="rounded-sm border border-porcelain/20 bg-midnight p-2.5">
                  <img
                    src={BOOKSTORE_PHOTO.src}
                    alt={BOOKSTORE_PHOTO.alt}
                    width={BOOKSTORE_PHOTO.width}
                    height={BOOKSTORE_PHOTO.height}
                    className="block w-full aspect-[4/3] object-cover"
                    style={{ objectPosition: BOOKSTORE_PHOTO.objectPosition }}
                  />
                  <figcaption className="mt-2 text-xs text-mist flex justify-between tabular-nums">
                    <span>{BOOKSTORE_PHOTO.title}</span>
                    <span className="text-gold">{BOOKSTORE_PHOTO.dateLabel}</span>
                  </figcaption>
                </figure>
                <p className="text-sm text-mist leading-relaxed">
                  Cetak 4 pose studio lalu seret dan lempar bebas di atas meja Polaroid dengan fisika
                  momentum GSAP Draggable &amp; Inertia.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={shotsTaken >= 4}
                    onClick={handleShutter}
                    className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-gold px-4 py-2 text-sm font-semibold text-midnight hover:bg-porcelain disabled:opacity-50"
                  >
                    <CameraIcon className="h-4 w-4" />
                    <span>{shotsTaken < 4 ? `Jepret kamera (${shotsTaken}/4)` : 'Strip lengkap (4/4)'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleTidyPolaroids}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-porcelain/30 px-4 py-2 text-sm text-porcelain hover:border-gold hover:text-gold"
                  >
                    <RefreshIcon className="h-4 w-4" />
                    <span>Rapikan foto</span>
                  </button>
                </div>
              </div>
              <div className="lg:col-span-7">
                <div
                  ref={polaroidBoardRef}
                  className="surface-light porcelain-paper relative h-[390px] sm:h-[420px] w-full overflow-hidden rounded-sm border border-cobalt/35"
                  aria-label="Meja Polaroid interaktif"
                >
                  <p className="pointer-events-none absolute top-2.5 left-3.5 text-xs font-semibold text-ink-muted">
                    Seret &amp; lempar Polaroid di atas meja
                  </p>
                  {STUDIO_FOUR_FRAMES.slice(0, shotsTaken).map((photo, idx) => {
                    const pos = INITIAL_POLAROID_OFFSETS[idx];
                    return (
                      <div
                        key={photo.id}
                        className="draggable-polaroid absolute w-40 sm:w-44 rounded-[2px] border border-cobalt/25 bg-[#fffdf8] p-2 shadow-[0_14px_30px_-14px_rgba(11,26,51,0.5)] cursor-grab active:cursor-grabbing"
                        style={{
                          left: `${pos.x}px`,
                          top: `${pos.y}px`,
                          transform: `rotate(${pos.r}deg)`,
                          zIndex: idx + 1,
                        }}
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          width={photo.width}
                          height={photo.height}
                          draggable="false"
                          className="block w-full aspect-[3/2] object-cover pointer-events-none"
                          style={{ objectPosition: photo.objectPosition }}
                        />
                        <p className="mt-1.5 text-[11px] font-medium text-midnight truncate">
                          {idx + 1}. {photo.title}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {zoneId === 'des-2025' && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-8 space-y-2">
                {ticketTorn ? (
                  videoError ? (
                    <div role="alert" className="rounded-sm border border-gold/45 bg-midnight p-6 space-y-3">
                      <p className="flex items-center gap-2 font-semibold text-gold">
                        <AlertIcon className="h-5 w-5" />
                        <span>Video belum bisa diputar</span>
                      </p>
                      <button
                        type="button"
                        onClick={() => setVideoError(false)}
                        className="min-h-11 rounded-sm bg-gold px-4 py-2 text-sm font-semibold text-midnight"
                      >
                        Muat ulang video
                      </button>
                    </div>
                  ) : (
                    <div className="rounded-sm border border-gold/45 bg-midnight p-2">
                      <video
                        key={activeVideoSrc}
                        controls
                        preload="metadata"
                        poster={POTTERY_VIDEO.poster}
                        onError={() => setVideoError(true)}
                        className="block w-full aspect-video bg-midnight object-contain rounded-[2px]"
                        aria-label="Rekaman hari pottery dan keliling Jakarta"
                      >
                        <source src={activeVideoSrc} type="video/mp4" />
                      </video>
                      <p className="mt-2 px-1 text-xs text-mist flex justify-between">
                        <span>{POTTERY_VIDEO.title}</span>
                        <span className="text-gold tabular-nums">{POTTERY_VIDEO.dateLabel}</span>
                      </p>
                    </div>
                  )
                ) : (
                  <figure className="rounded-sm border border-porcelain/20 bg-midnight p-2">
                    <img
                      src={CINEMA_SCREEN_PHOTO.src}
                      alt={CINEMA_SCREEN_PHOTO.alt}
                      width={CINEMA_SCREEN_PHOTO.width}
                      height={CINEMA_SCREEN_PHOTO.height}
                      className="block w-full aspect-video object-cover rounded-[2px]"
                      style={{ objectPosition: CINEMA_SCREEN_PHOTO.objectPosition }}
                    />
                    <figcaption className="mt-2 px-1 text-xs text-mist flex justify-between">
                      <span>{CINEMA_SCREEN_PHOTO.title}</span>
                      <span className="text-gold tabular-nums">{CINEMA_SCREEN_PHOTO.dateLabel}</span>
                    </figcaption>
                  </figure>
                )}
              </div>
              <div className="md:col-span-4 rounded-sm border border-dashed border-gold/70 bg-midnight p-4 space-y-4">
                <div ref={ticketStubRef} className="space-y-3">
                  <img
                    src={CINEMA_TICKET_PHOTO.src}
                    alt={CINEMA_TICKET_PHOTO.alt}
                    width={CINEMA_TICKET_PHOTO.width}
                    height={CINEMA_TICKET_PHOTO.height}
                    className="block w-full aspect-[4/3] object-cover rounded-[2px]"
                    style={{ objectPosition: CINEMA_TICKET_PHOTO.objectPosition }}
                  />
                  <p className="text-xs sm:text-sm text-mist">
                    Sobek tiket <strong className="text-porcelain">Ka Fadia · 2x Donat Kampoeng</strong>{' '}
                    untuk memutar rekaman asli hari pottery.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleTearTicket}
                  className="w-full inline-flex min-h-11 items-center justify-center gap-2 rounded-sm bg-gold px-4 py-2.5 text-sm font-semibold text-midnight hover:bg-porcelain"
                >
                  <TicketIcon className="h-4 w-4" />
                  <span>{ticketTorn ? 'Kembali ke layar LSF' : 'Sobek tiket & putar film'}</span>
                </button>
              </div>
            </div>
          )}

          {zoneId === 'mar-2026' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-mist max-w-[56ch]">
                  Potongan perjalanan Januari hingga 15 Maret 2026 sebelum pulang dengan bus kuning
                  Jakarta.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    aria-pressed={jakartaCyanotype}
                    onClick={() => setJakartaCyanotype((prev) => !prev)}
                    className="min-h-11 rounded-sm border border-porcelain/30 px-4 py-2 text-xs sm:text-sm font-medium text-porcelain hover:border-gold hover:text-gold"
                  >
                    {jakartaCyanotype ? 'Warna asli' : 'Mode sianotipe'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenArchive();
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-sm bg-gold px-4 py-2 text-xs sm:text-sm font-semibold text-midnight hover:bg-porcelain"
                  >
                    <GridIcon className="h-4 w-4" />
                    <span>Buka arsip 19 foto</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {JAKARTA_WINDOW_PHOTOS.map((photo) => (
                  <figure key={photo.id} className="rounded-sm border border-porcelain/20 bg-midnight p-2.5">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      className={[
                        'block w-full aspect-[4/3] object-cover rounded-[2px]',
                        jakartaCyanotype ? 'cyanotype-tone' : 'natural-tone',
                      ].join(' ')}
                      style={{ objectPosition: photo.objectPosition }}
                    />
                    <figcaption className="mt-2 space-y-0.5">
                      <p className="text-xs font-semibold text-gold tabular-nums">{photo.dateLabel}</p>
                      <p className="text-sm text-porcelain font-medium">{photo.title}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          {/* LEVEL 5 FINALE: Combined Love Letter + 2027 Countdown & Wish Lanterns */}
          {zoneId === 'des-2026' && (
            <div className="space-y-6">
              <div role="tablist" aria-label="Pilih bagian finale" className="inline-flex rounded-sm border border-porcelain/25 bg-midnight p-1">
                <button
                  role="tab"
                  type="button"
                  aria-selected={finaleTab === 'letter'}
                  onClick={() => setFinaleTab('letter')}
                  className={[
                    'min-h-11 rounded-[2px] px-4 py-2 text-sm font-semibold',
                    finaleTab === 'letter' ? 'bg-gold text-midnight' : 'text-porcelain hover:text-gold',
                  ].join(' ')}
                >
                  Surat 21·12
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={finaleTab === 'newyear'}
                  onClick={() => setFinaleTab('newyear')}
                  className={[
                    'min-h-11 rounded-[2px] px-4 py-2 text-sm font-semibold',
                    finaleTab === 'newyear' ? 'bg-gold text-midnight' : 'text-porcelain hover:text-gold',
                  ].join(' ')}
                >
                  Tahun Baru 2027 &amp; Lentera
                </button>
              </div>

              {finaleTab === 'letter' ? (
                <div className="mx-auto max-w-2xl">
                  {!letterOpen ? (
                    <div className="text-center py-6 space-y-6">
                      <p className="text-sm sm:text-base text-mist max-w-[48ch] mx-auto leading-relaxed">
                        Satu setengah tahun berjalan dengan sabar sampai tanggal 21 Desember 2026.
                        Pecahkan segel untuk membaca suratku untukmu.
                      </p>
                      <button
                        ref={sealRef}
                        type="button"
                        onClick={handleOpenLetter}
                        aria-label="Satukan cahaya dan buka surat 21 Desember"
                        className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-gold text-midnight font-display text-xl font-bold shadow-[0_14px_38px_-10px_rgba(240,194,107,0.55)] hover:scale-105 tabular-nums"
                      >
                        <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-2 h-[calc(100%+16px)] w-[calc(100%+16px)] text-gold" fill="none" aria-hidden="true">
                          <circle className="anim-seal-ring" cx="50" cy="50" r="46" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 6" />
                        </svg>
                        {LETTER_META.sealText}
                      </button>
                      <div>
                        <button
                          type="button"
                          onClick={handleOpenLetter}
                          className="min-h-11 rounded-sm bg-porcelain px-6 py-3 text-sm font-semibold text-midnight hover:bg-gold"
                        >
                          Satukan cahaya &amp; buka surat
                        </button>
                      </div>
                    </div>
                  ) : (
                    <article ref={letterRef} className="surface-light rounded-sm border border-cobalt/30 bg-[#fffdf8] text-midnight p-6 sm:p-9 space-y-5">
                      <div className="flex flex-wrap justify-between gap-2 border-b border-cobalt/20 pb-3">
                        <h3 className="anim-letter-line font-display italic text-2xl sm:text-3xl text-cobalt">
                          {LETTER_META.salutation}
                        </h3>
                        <span className="anim-letter-line text-sm font-semibold text-gold-deep tabular-nums">
                          {LETTER_META.date}
                        </span>
                      </div>
                      <div className="space-y-4 text-sm sm:text-base leading-[1.78] text-midnight">
                        {LETTER_PARAGRAPHS.map((p, i) => (
                          <p key={i} className="anim-letter-line">{p}</p>
                        ))}
                      </div>
                      <div className="anim-letter-line pt-4 border-t border-cobalt/15 flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="text-xs text-ink-muted">{LETTER_META.closing}</p>
                          <p className="font-display italic text-xl text-midnight">{LETTER_META.signature}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setLetterOpen(false)}
                          className="min-h-11 rounded-sm border border-cobalt px-4 py-2 text-sm font-semibold text-cobalt hover:bg-cobalt hover:text-porcelain"
                        >
                          Lipat kembali surat
                        </button>
                      </div>
                    </article>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-6 space-y-5">
                    <h3 className="font-display text-3xl text-porcelain">
                      {isNewYear ? 'Selamat datang 2027' : 'Menuju 1 Januari 2027'}
                    </h3>
                    <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
                      {[
                        { label: 'Hari', value: padTwo(untilNewYear2027.days) },
                        { label: 'Jam', value: padTwo(untilNewYear2027.hours) },
                        { label: 'Menit', value: padTwo(untilNewYear2027.minutes) },
                        { label: 'Detik', value: padTwo(untilNewYear2027.seconds) },
                      ].map((u) => (
                        <div key={u.label} className="rounded-sm border border-porcelain/20 bg-midnight p-3 text-center">
                          <dd className="font-display text-2xl sm:text-3xl text-porcelain">{u.value}</dd>
                          <dt className="text-xs text-mist">{u.label}</dt>
                        </div>
                      ))}
                    </dl>
                    <p className="text-sm text-gold tabular-nums">
                      Bersama sejak 21 Desember 2026: {elapsedSinceAnniversary.days} hari,{' '}
                      {padTwo(elapsedSinceAnniversary.hours)} jam, {padTwo(elapsedSinceAnniversary.minutes)}{' '}
                      menit, {padTwo(elapsedSinceAnniversary.seconds)} detik
                    </p>
                    <button
                      type="button"
                      onClick={burstCenter}
                      className="min-h-11 rounded-sm bg-gold px-5 py-2.5 text-sm font-semibold text-midnight hover:bg-porcelain"
                    >
                      Nyalakan kembang api 2027
                    </button>
                  </div>

                  <div className="lg:col-span-6 rounded-sm border border-porcelain/20 bg-midnight p-5 space-y-4">
                    <form onSubmit={handleWishSubmit} noValidate className="space-y-3">
                      <label htmlFor="lantern-wish-input" className="block text-sm font-medium text-porcelain">
                        Lepaskan lentera harapan 2027
                      </label>
                      <textarea
                        id="lantern-wish-input"
                        rows={2}
                        value={wishText}
                        onChange={(e) => {
                          setWishText(e.target.value);
                          if (wishError) setWishError('');
                        }}
                        placeholder="Contoh: tamatkan game co-op bareng di 2027."
                        aria-invalid={Boolean(wishError)}
                        aria-describedby={wishError ? 'lantern-wish-error' : undefined}
                        className="w-full rounded-sm border border-porcelain/30 bg-midnight-elevated px-3.5 py-2.5 text-sm text-porcelain placeholder:text-mist/70 focus:border-gold"
                      />
                      {wishError && (
                        <p id="lantern-wish-error" role="alert" className="flex items-center gap-1.5 text-xs text-gold">
                          <AlertIcon className="h-4 w-4 shrink-0" />
                          <span>{wishError}</span>
                        </p>
                      )}
                      {wishNotice && !wishError && (
                        <p role="status" className="text-xs text-mist">{wishNotice}</p>
                      )}
                      <button
                        type="submit"
                        className="inline-flex min-h-11 items-center gap-2 rounded-sm bg-cobalt px-4 py-2 text-sm font-semibold text-porcelain border border-porcelain/20 hover:bg-gold hover:text-midnight"
                      >
                        <LanternIcon className="h-4 w-4" />
                        <span>Simpan lentera 2027</span>
                      </button>
                    </form>

                    <div className="border-t border-porcelain/15 pt-3">
                      {wishes.length === 0 ? (
                        <p className="text-xs text-mist">
                          Belum ada lentera tersimpan. Tulis harapan pertamamu di atas.
                        </p>
                      ) : (
                        <ul className="space-y-2 max-h-40 overflow-y-auto" aria-label="Daftar lentera 2027">
                          {wishes.map((w) => (
                            <li key={w.id} className="flex items-start justify-between gap-2 rounded-sm border border-porcelain/15 bg-midnight-elevated px-3 py-2">
                              <div className="min-w-0">
                                <p className="text-sm text-porcelain break-words">{w.text}</p>
                                <p className="text-[11px] text-mist tabular-nums">{w.createdAt}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => onRemoveWish(w.id)}
                                aria-label={`Hapus harapan: ${w.text}`}
                                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-sm text-mist hover:text-gold"
                              >
                                <TrashIcon />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
