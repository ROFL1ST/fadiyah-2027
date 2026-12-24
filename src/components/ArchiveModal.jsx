import { useEffect, useMemo, useRef, useState } from 'react';
import { Flip } from '../utils/gsapSetup.js';
import { GALLERY_FILTERS, GALLERY_ITEMS } from '../data/memories.js';
import { AlertIcon, ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons.jsx';

export default function ArchiveModal({ isOpen, motionEnabled, onClose }) {
  const [filterId, setFilterId] = useState('all');
  const [printMode, setPrintMode] = useState('natural');
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);
  const [failedIds, setFailedIds] = useState({});
  const closeBtnRef = useRef(null);
  const gridRef = useRef(null);
  const flipStateRef = useRef(null);

  const visibleItems = useMemo(() => {
    if (filterId === 'all') return GALLERY_ITEMS;
    return GALLERY_ITEMS.filter((item) => item.chapterId === filterId);
  }, [filterId]);

  // Run GSAP Flip animation after DOM updates when filter changes.
  useEffect(() => {
    if (!flipStateRef.current || !motionEnabled || activePhotoIndex !== null) return;
    const state = flipStateRef.current;
    flipStateRef.current = null;
    Flip.from(state, {
      duration: 0.52,
      ease: 'power3.out',
      stagger: 0.025,
      scale: true,
      absolute: false,
    });
  }, [filterId, motionEnabled, activePhotoIndex]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (activePhotoIndex !== null) {
          setActivePhotoIndex(null);
        } else {
          onClose();
        }
      } else if (activePhotoIndex !== null && event.key === 'ArrowRight') {
        event.preventDefault();
        setActivePhotoIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
      } else if (activePhotoIndex !== null && event.key === 'ArrowLeft') {
        event.preventDefault();
        setActivePhotoIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activePhotoIndex, visibleItems.length, onClose]);

  if (!isOpen) return null;

  const handleFilterClick = (nextFilterId) => {
    if (nextFilterId === filterId) return;
    if (motionEnabled && gridRef.current) {
      const items = gridRef.current.querySelectorAll('.flip-photo-item');
      if (items.length > 0) {
        flipStateRef.current = Flip.getState(items);
      }
    }
    setFilterId(nextFilterId);
    setActivePhotoIndex(null);
  };

  const activePhoto = activePhotoIndex !== null ? visibleItems[activePhotoIndex] : null;
  const isCyanotype = printMode === 'cyanotype';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Arsip lengkap 19 foto"
      className="fixed inset-0 z-50 flex flex-col bg-midnight text-porcelain overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-porcelain/20 bg-midnight-elevated px-4 py-3 sm:px-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl text-porcelain">
            Arsip Lengkap <span className="italic text-gold">19 Foto</span>
          </h2>
          <p className="text-xs sm:text-sm text-mist tabular-nums">
            {visibleItems.length} foto ditampilkan · September 2025 hingga Maret 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Mode warna foto"
            className="inline-flex rounded-sm border border-porcelain/30 bg-midnight p-1"
          >
            <button
              type="button"
              aria-pressed={!isCyanotype}
              onClick={() => setPrintMode('natural')}
              className={[
                'min-h-11 rounded-[2px] px-3 py-1.5 text-xs sm:text-sm font-medium',
                !isCyanotype
                  ? 'bg-porcelain text-midnight font-semibold'
                  : 'text-porcelain hover:text-gold',
              ].join(' ')}
            >
              Warna asli
            </button>
            <button
              type="button"
              aria-pressed={isCyanotype}
              onClick={() => setPrintMode('cyanotype')}
              className={[
                'min-h-11 rounded-[2px] px-3 py-1.5 text-xs sm:text-sm font-medium',
                isCyanotype
                  ? 'bg-gold text-midnight font-semibold'
                  : 'text-porcelain hover:text-gold',
              ].join(' ')}
            >
              Cetak sianotipe
            </button>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Tutup arsip foto"
            onClick={onClose}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-porcelain/35 text-porcelain hover:border-gold hover:text-gold"
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      {activePhoto ? (
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex flex-col justify-center">
          <div className="mx-auto w-full max-w-4xl space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-gold tabular-nums">
                {activePhotoIndex + 1} / {visibleItems.length} · {activePhoto.dateLabel}
              </span>
              <button
                type="button"
                onClick={() => setActivePhotoIndex(null)}
                className="min-h-11 rounded-sm border border-porcelain/30 px-4 py-2 text-sm text-porcelain hover:border-gold hover:text-gold"
              >
                Kembali ke grid
              </button>
            </div>

            <div className="flex justify-center rounded-sm border border-porcelain/20 bg-midnight-elevated p-3">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                width={activePhoto.width}
                height={activePhoto.height}
                className={[
                  'max-h-[60dvh] w-auto h-auto object-contain',
                  isCyanotype ? 'cyanotype-tone' : 'natural-tone',
                ].join(' ')}
              />
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1 max-w-[60ch]">
                <h3 className="font-display text-2xl text-porcelain">{activePhoto.title}</h3>
                <p className="text-sm sm:text-base text-mist leading-relaxed">
                  {activePhoto.caption}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex(
                      (prev) => (prev - 1 + visibleItems.length) % visibleItems.length
                    )
                  }
                  className="inline-flex min-h-11 items-center gap-1 rounded-sm border border-porcelain/35 px-4 py-2 text-sm font-medium text-porcelain hover:border-gold hover:text-gold"
                >
                  <ChevronLeftIcon className="h-4 w-4" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIndex((prev) => (prev + 1) % visibleItems.length)
                  }
                  className="inline-flex min-h-11 items-center gap-1 rounded-sm bg-gold px-4 py-2 text-sm font-semibold text-midnight hover:bg-porcelain"
                >
                  <span>Berikutnya</span>
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-8 sm:py-6">
          <div className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter bab foto">
              {GALLERY_FILTERS.map((filter) => {
                const active = filter.id === filterId;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFilterClick(filter.id)}
                    className={[
                      'min-h-11 rounded-sm border px-4 py-2 text-sm transition-colors',
                      active
                        ? 'bg-cobalt text-gold border-gold font-semibold'
                        : 'bg-midnight-elevated text-porcelain border-porcelain/25 hover:border-porcelain font-medium',
                    ].join(' ')}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {visibleItems.length === 0 ? (
              <div className="rounded-sm border border-porcelain/25 bg-midnight-elevated p-8 text-center">
                <p className="text-base text-porcelain">Belum ada foto pada filter ini.</p>
                <button
                  type="button"
                  onClick={() => handleFilterClick('all')}
                  className="mt-4 min-h-11 rounded-sm bg-gold px-5 py-2 text-sm font-semibold text-midnight"
                >
                  Tampilkan semua foto
                </button>
              </div>
            ) : (
              <div
                ref={gridRef}
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 pb-8"
              >
                {visibleItems.map((item, idx) => {
                  const hasFailed = Boolean(failedIds[item.id]);
                  return (
                    <figure
                      key={item.id}
                      data-flip-id={item.id}
                      className="flip-photo-item rounded-sm border border-porcelain/15 bg-midnight-elevated p-3"
                    >
                      {hasFailed ? (
                        <div className="flex flex-col items-center gap-3 bg-midnight px-4 py-8 text-center text-sm text-mist">
                          <AlertIcon className="h-5 w-5 text-gold" />
                          <span>Foto gagal dimuat.</span>
                          <button
                            type="button"
                            onClick={() =>
                              setFailedIds((prev) => {
                                const next = { ...prev };
                                delete next[item.id];
                                return next;
                              })
                            }
                            className="min-h-11 rounded-sm border border-gold px-4 py-2 text-xs font-semibold text-gold"
                          >
                            Muat ulang
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          aria-label={`Buka foto: ${item.title} (${item.dateLabel})`}
                          className="group block w-full overflow-hidden rounded-[2px] bg-midnight"
                        >
                          <img
                            src={item.src}
                            alt={item.alt}
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            onError={() =>
                              setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                            }
                            className={[
                              'block w-full h-auto aspect-[4/3] object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]',
                              isCyanotype ? 'cyanotype-tone' : 'natural-tone',
                            ].join(' ')}
                            style={{ objectPosition: item.objectPosition }}
                          />
                        </button>
                      )}
                      <figcaption className="mt-2.5 space-y-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-porcelain leading-snug">
                            {item.title}
                          </span>
                          <span className="shrink-0 text-xs text-gold tabular-nums">
                            {item.dateLabel}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-mist leading-relaxed">
                          {item.caption}
                        </p>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
