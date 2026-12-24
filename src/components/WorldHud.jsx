import { useEffect, useRef, useState } from 'react';
import { gsap } from '../utils/gsapSetup.js';
import { COLLECTIBLES, MORPH_PATHS, ZONES } from '../utils/worldData.js';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  GridIcon,
  HeartIcon,
  LayersIcon,
  PauseIcon,
  PlayIcon,
  RefreshIcon,
} from './Icons.jsx';

export default function WorldHud({
  activeZoneIndex,
  collectedStars,
  visitedZones,
  knockedCount,
  defeatedBossCount = 0,
  hearts = 3,
  activeBoss = null,
  combatBanner = '',
  nearestZone,
  activeKeys,
  guardPressed = false,
  combatHud = { guardEnergy: 100, dashReady: true, dashProgress: 100, comboStep: 0 },
  motionEnabled,
  onToggleMotion,
  onTeleportZone,
  onOpenArchive,
  onOpenNearest,
  onVirtualKey,
  onJump,
  onAttack,
  onGuardChange,
  onDash,
  onActionBurst,
  onResetProps,
}) {
  const [mapOpen, setMapOpen] = useState(false);
  const morphPathRef = useRef(null);
  const mobileMorphPathRef = useRef(null);
  const zoneLabelRef = useRef(null);
  const mobileZoneLabelRef = useRef(null);
  const mapBtnRef = useRef(null);
  const zone = ZONES[activeZoneIndex] || ZONES[0];

  useEffect(() => {
    const targetShape = MORPH_PATHS[zone.morphShapeKey] || MORPH_PATHS.star;
    [morphPathRef.current, mobileMorphPathRef.current].forEach((pathEl) => {
      if (!pathEl) return;
      if (!motionEnabled) {
        pathEl.setAttribute('d', targetShape);
        return;
      }
      gsap.to(pathEl, {
        duration: 0.5,
        morphSVG: targetShape,
        ease: 'power3.inOut',
      });
    });
  }, [zone.morphShapeKey, motionEnabled]);

  useEffect(() => {
    const fullText = `${zone.shortLabel} · ${zone.title}`;
    [zoneLabelRef.current, mobileZoneLabelRef.current].forEach((labelEl) => {
      if (!labelEl) return;
      if (!motionEnabled) {
        labelEl.textContent = fullText;
        return;
      }
      gsap.to(labelEl, {
        duration: 0.5,
        scrambleText: {
          text: fullText,
          chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ·0123456789',
          speed: 0.65,
        },
        ease: 'none',
      });
    });
  }, [zone.shortLabel, zone.title, motionEnabled]);

  useEffect(() => {
    if (!mapOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMapOpen(false);
        mapBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapOpen]);

  // setPointerCapture keeps touch running smoothly even if a thumb slides slightly
  const holdProps = (code) => ({
    onPointerDown: (e) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events.
      }
      onVirtualKey(code, true);
    },
    onPointerUp: () => onVirtualKey(code, false),
    onPointerCancel: () => onVirtualKey(code, false),
    onLostPointerCapture: () => onVirtualKey(code, false),
  });

  const leftActive = activeKeys.has('KeyA') || activeKeys.has('ArrowLeft');
  const rightActive = activeKeys.has('KeyD') || activeKeys.has('ArrowRight');
  const jumpActive =
    activeKeys.has('KeyW') || activeKeys.has('ArrowUp') || activeKeys.has('Space');

  const guardHoldProps = {
    onPointerDown: (e) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events.
      }
      onGuardChange?.(true);
    },
    onPointerUp: () => onGuardChange?.(false),
    onPointerCancel: () => onGuardChange?.(false),
    onLostPointerCapture: () => onGuardChange?.(false),
    onKeyDown: (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onGuardChange?.(true);
      }
    },
    onKeyUp: () => onGuardChange?.(false),
  };

  const handleHandheldA = () => {
    if (nearestZone) {
      onOpenNearest();
    } else if (activeBoss) {
      onAttack?.();
    } else {
      onAttack?.();
      onActionBurst?.();
    }
  };

  const guardEnergy = Math.max(0, Math.min(100, Math.round(combatHud?.guardEnergy ?? 100)));
  const dashReady = combatHud?.dashReady ?? true;
  const dashProgress = Math.max(0, Math.min(100, Math.round(combatHud?.dashProgress ?? (dashReady ? 100 : 0))));
  const activeComboStep = combatHud?.comboStep ?? 0;

  const canResetWorld = knockedCount > 0 || defeatedBossCount > 0;

  const handleHandheldDown = () => {
    if (nearestZone) {
      onOpenNearest();
    } else {
      setMapOpen((prev) => !prev);
    }
  };

  return (
    <>
      {/* Desktop & Tablet floating header (and Mobile header only when motion is paused) */}
      <header
        className={[
          'pointer-events-none fixed inset-x-0 top-0 z-40 px-2.5 pt-2.5 sm:px-5 sm:pt-4',
          motionEnabled ? 'hidden md:block' : 'block',
        ].join(' ')}
      >
        <div className="mx-auto flex max-w-[1560px] items-start justify-between gap-2">
          {/* Top-left: MorphSVG emblem + ScrambleText label */}
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-sm border border-porcelain/25 bg-midnight/92 px-2.5 py-2 sm:px-3 backdrop-blur-sm min-h-11 max-w-[56vw] sm:max-w-none shadow-lg">
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-gold"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path ref={morphPathRef} d={MORPH_PATHS.lens} />
            </svg>
            <div className="min-w-0">
              <p ref={zoneLabelRef} className="text-xs sm:text-sm font-semibold text-porcelain truncate">
                {zone.shortLabel} · {zone.title}
              </p>
              <p className="text-[10px] sm:text-[11px] text-gold tabular-nums truncate">
                {zone.dateLabel} · {collectedStars.length}/{COLLECTIBLES.length}★
              </p>
            </div>
          </div>

          {/* Top-right: Counters & quick buttons */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <div
              className="hidden lg:flex items-center gap-3 rounded-sm border border-porcelain/25 bg-midnight/92 px-3.5 min-h-11 text-xs tabular-nums shadow-lg"
              aria-label={`Nyawa ${hearts} dari 3, Bintang ${collectedStars.length} dari ${COLLECTIBLES.length}, Level ${visitedZones.length} dari ${ZONES.length}`}
            >
              <span className="inline-flex items-center gap-1 text-gold" aria-hidden="true">
                {[0, 1, 2].map((idx) => (
                  <HeartIcon key={idx} filled={idx < hearts} className="h-3.5 w-3.5" />
                ))}
              </span>
              <span className="h-3.5 w-px bg-porcelain/20" aria-hidden="true" />
              <span className="text-gold font-semibold">
                Bintang {collectedStars.length}/{COLLECTIBLES.length}
              </span>
              <span className="h-3.5 w-px bg-porcelain/20" aria-hidden="true" />
              <span className="text-mist font-semibold">
                Level {visitedZones.length}/{ZONES.length}
              </span>
            </div>

            {canResetWorld && motionEnabled && (
              <button
                type="button"
                onClick={onResetProps}
                aria-label="Susun ulang objek dunia"
                className="hidden md:inline-flex min-h-11 items-center gap-1.5 rounded-sm border border-gold/45 bg-midnight/92 px-3 py-2 text-xs font-medium text-gold hover:bg-gold hover:text-midnight shadow-lg"
              >
                <RefreshIcon className="h-4 w-4" />
                <span>Susun ulang</span>
              </button>
            )}

            <button
              type="button"
              onClick={onOpenArchive}
              aria-label="Buka arsip 19 foto"
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border border-porcelain/25 bg-midnight/92 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-porcelain backdrop-blur-sm hover:border-gold hover:text-gold shadow-lg"
            >
              <GridIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Arsip 19</span>
            </button>

            <button
              ref={mapBtnRef}
              type="button"
              aria-expanded={mapOpen}
              aria-controls="world-map-drawer"
              aria-label="Buka peta level"
              onClick={() => setMapOpen((prev) => !prev)}
              className={[
                'inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold backdrop-blur-sm transition-colors hover:border-gold hover:text-gold shadow-lg',
                mapOpen ? 'border-gold bg-cobalt text-gold' : 'border-gold/55 bg-midnight/92 text-gold',
              ].join(' ')}
            >
              <LayersIcon className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">{mapOpen ? 'Tutup' : 'Peta'}</span>
            </button>

            <button
              type="button"
              onClick={onToggleMotion}
              aria-pressed={!motionEnabled}
              aria-label={motionEnabled ? 'Jeda animasi' : 'Putar animasi'}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-sm border border-porcelain/25 bg-midnight/92 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-porcelain backdrop-blur-sm hover:border-gold hover:text-gold shadow-lg"
            >
              {motionEnabled ? <PauseIcon /> : <PlayIcon />}
              <span className="hidden md:inline">{motionEnabled ? 'Jeda' : 'Putar'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Boss Arena HP Banner */}
      {motionEnabled && activeBoss && (
        <div className="pointer-events-none fixed inset-x-0 top-18 z-30 hidden justify-center px-4 md:flex">
          <div className="w-full max-w-md rounded-sm border border-gold bg-midnight/95 px-4 py-2 shadow-xl">
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="text-gold">
                {activeBoss.tier === 'mini' ? 'MINI BOS' : 'BIG BOS'} · {activeBoss.name}
              </span>
              <span className="text-porcelain tabular-nums">
                {activeBoss.hp}/{activeBoss.maxHp} HP
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-xs bg-cobalt">
              <div
                className="h-full bg-gold transition-[width] duration-150"
                style={{ width: `${Math.round((activeBoss.hp / activeBoss.maxHp) * 100)}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-mist">
              Tangkis (<strong className="text-gold">Shift</strong>) tepat waktu untuk memantulkan serangan, Hindar (<strong className="text-gold">C</strong>), atau Serang (<strong className="text-gold">F</strong>) / Lompat!
            </p>
          </div>
        </div>
      )}

      {/* Transient Combat / Victory Toast */}
      {combatBanner && (
        <div
          role="status"
          aria-live="polite"
          className={[
            'pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4 md:top-36',
            activeBoss ? 'top-[104px]' : 'top-[56px]',
          ].join(' ')}
        >
          <p className="rounded-sm border border-gold bg-midnight/95 px-4 py-2 text-xs sm:text-sm font-semibold text-gold shadow-xl text-center">
            {combatBanner}
          </p>
        </div>
      )}

      {/* Desktop & Tablet Bottom Keycaps + Level Stepper */}
      {motionEnabled && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden md:flex items-end justify-between gap-2 px-5 pb-4">
          <div className="pointer-events-auto flex items-center gap-2" aria-label="Kontrol arah kiri dan kanan">
            <button
              type="button"
              aria-label="Lari kiri (A)"
              className={`keycap min-w-[46px] min-h-[46px] gap-1 ${leftActive ? 'keycap-active' : ''}`}
              {...holdProps('KeyA')}
            >
              <ChevronLeftIcon className="h-4 w-4" />
              <span>A</span>
            </button>
            <button
              type="button"
              aria-label="Lari kanan (D)"
              className={`keycap min-w-[46px] min-h-[46px] gap-1 ${rightActive ? 'keycap-active' : ''}`}
              {...holdProps('KeyD')}
            >
              <span>D</span>
              <ChevronRightIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Tangkis atau pantulkan serangan (Shift)"
              className={`keycap min-h-[46px] flex-col gap-0.5 px-3 ${guardPressed ? 'keycap-active' : ''}`}
              {...guardHoldProps}
            >
              <span className="leading-none">Shift · Tangkis</span>
              <span
                className={`block h-1 w-14 overflow-hidden rounded-full ${guardPressed ? 'bg-midnight/30' : 'bg-cobalt'}`}
                aria-hidden="true"
              >
                <span
                  className={`block h-full transition-[width] duration-75 ${guardPressed ? 'bg-midnight' : 'bg-gold'}`}
                  style={{ width: `${guardEnergy}%` }}
                />
              </span>
            </button>

            <button
              type="button"
              onClick={onDash}
              disabled={!dashReady}
              aria-label="Hindar cepat (C)"
              className="keycap min-h-[46px] px-3 whitespace-nowrap disabled:opacity-45 hover:border-gold hover:text-gold"
            >
              C · Hindar
            </button>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            {nearestZone && (
              <button
                type="button"
                onClick={onOpenNearest}
                aria-label={`Buka ${nearestZone.title} (E)`}
                className="keycap min-h-[46px] border-gold bg-gold px-3.5 text-xs font-bold text-midnight hover:bg-porcelain whitespace-nowrap"
              >
                E · {nearestZone.promptLabel}
              </button>
            )}

            <button
              type="button"
              onClick={onAttack}
              aria-label="Serang bintang emas (F)"
              className={[
                'keycap min-h-[46px] px-3.5 whitespace-nowrap',
                activeBoss
                  ? 'border-gold bg-gold text-midnight hover:bg-porcelain'
                  : 'hover:border-gold hover:text-gold',
              ].join(' ')}
            >
              F · Serang
            </button>

            <button
              type="button"
              aria-label="Lompat (W atau Spasi)"
              onPointerDown={(e) => {
                e.preventDefault();
                onJump();
              }}
              onClick={(e) => {
                if (e.detail === 0) onJump();
              }}
              className={`keycap min-h-[46px] px-4 ${jumpActive ? 'keycap-active' : ''}`}
            >
              Lompat
            </button>

            <div
              className="inline-flex items-center gap-1 rounded-sm border border-porcelain/25 bg-midnight/92 p-1 backdrop-blur-sm shadow-lg"
              role="group"
              aria-label="Pindah level"
            >
              <button
                type="button"
                disabled={activeZoneIndex === 0}
                onClick={() => onTeleportZone(activeZoneIndex - 1)}
                aria-label="Level sebelumnya"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[2px] text-porcelain hover:bg-cobalt hover:text-gold disabled:opacity-40"
              >
                <ArrowUpIcon className="h-4 w-4 -rotate-90" />
              </button>
              <span className="px-1.5 text-xs font-semibold text-gold tabular-nums whitespace-nowrap">
                {activeZoneIndex + 1}/{ZONES.length}
              </span>
              <button
                type="button"
                disabled={activeZoneIndex === ZONES.length - 1}
                onClick={() => onTeleportZone(activeZoneIndex + 1)}
                aria-label="Level berikutnya"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-[2px] text-porcelain hover:bg-cobalt hover:text-gold disabled:opacity-40"
              >
                <ArrowDownIcon className="h-4 w-4 -rotate-90" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MOBILE GAME BOY / NINTENDO HANDHELD SHELL OVERLAY (< 768px)
          Top Bezel Status Bar + Bottom Tactile Console Control Deck
          ===================================================================== */}
      {motionEnabled && (
        <>
          {/* Mobile LCD Top Bezel Status Strip (fits cleanly inside reserved h-8 slot) */}
          <div
            className="fixed top-[18px] left-[20px] right-[20px] z-40 flex h-8 items-center justify-between gap-2 md:hidden"
            aria-label="Status layar konsol"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-gold"
                title="Konsol aktif"
                aria-hidden="true"
              />
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-gold"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path ref={mobileMorphPathRef} d={MORPH_PATHS.lens} />
              </svg>
              <p
                ref={mobileZoneLabelRef}
                className="text-[11px] font-semibold text-porcelain truncate"
              >
                {zone.shortLabel} · {zone.title}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2 text-[11px] font-bold tabular-nums">
              <span className="inline-flex items-center gap-0.5 text-gold" aria-label={`Nyawa ${hearts} dari 3`}>
                {[0, 1, 2].map((idx) => (
                  <HeartIcon key={idx} filled={idx < hearts} className="h-3 w-3" />
                ))}
              </span>
              <span className="text-gold">
                {collectedStars.length}/{COLLECTIBLES.length}★
              </span>
              <span className="text-mist">
                Lv {visitedZones.length}/{ZONES.length}
              </span>
            </div>
          </div>

          {/* In-Screen Mobile LCD Boss Bar */}
          {activeBoss && (
            <div
              className="pointer-events-none fixed top-[54px] left-[22px] right-[22px] z-35 rounded-sm border border-gold/85 bg-midnight/92 px-2.5 py-1 md:hidden"
              aria-label={`${activeBoss.name} ${activeBoss.hp} dari ${activeBoss.maxHp} HP`}
            >
              <div className="flex items-center justify-between gap-2 text-[10px] font-bold">
                <span className="truncate text-gold">
                  {activeBoss.tier === 'mini' ? 'MINI BOS' : 'BIG BOS'} · {activeBoss.name}
                </span>
                {activeBoss.isTelegraphing ? (
                  <span className="shrink-0 rounded-xs bg-gold px-1.5 py-0.5 text-[9px] font-extrabold text-midnight">
                    ! AWAS · L / R
                  </span>
                ) : (
                  <span className="shrink-0 text-porcelain tabular-nums">
                    HP {activeBoss.hp}/{activeBoss.maxHp}
                  </span>
                )}
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-xs bg-cobalt">
                <div
                  className="h-full bg-gold transition-[width] duration-150"
                  style={{ width: `${Math.round((activeBoss.hp / activeBoss.maxHp) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Mobile Game Boy / GBA Lower Control Deck */}
          <section
            aria-label="Kontrol konsol genggam Blue Boy"
            className="fixed inset-x-0 bottom-0 z-40 flex h-[43dvh] min-h-[304px] max-h-[354px] flex-col justify-between px-3.5 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] handheld-shell md:hidden"
          >
            {/* Top Shoulder Row: Molded GBA L (Guard/Parry) + Tactical/Combo Chip + R (Dodge Dash) */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label="L: Tangkis atau pantulkan serangan"
                className={[
                  'handheld-shoulder-btn inline-flex min-h-11 shrink-0 flex-col items-center justify-center rounded-tl-xl rounded-tr-sm rounded-b-sm border px-2.5 text-[10px] font-bold tracking-[0.06em] select-none touch-none',
                  guardPressed
                    ? 'border-porcelain bg-gold text-midnight'
                    : 'border-porcelain/35 bg-midnight text-porcelain',
                ].join(' ')}
                {...guardHoldProps}
              >
                <span className="leading-none">L · TANGKIS</span>
                <span
                  className={`mt-1 block h-1 w-12 overflow-hidden rounded-full ${guardPressed ? 'bg-midnight/30' : 'bg-cobalt'}`}
                  aria-hidden="true"
                >
                  <span
                    className={`block h-full transition-[width] duration-75 ${guardPressed ? 'bg-midnight' : 'bg-gold'}`}
                    style={{ width: `${guardEnergy}%` }}
                  />
                </span>
              </button>

              {activeBoss || activeComboStep > 0 ? (
                <div
                  className="inline-flex min-w-0 items-center justify-center gap-1.5 rounded-sm border border-gold/80 bg-midnight px-2 py-1.5 text-[10px] font-bold text-gold"
                  aria-label={`Kombo ${activeComboStep} dari 3`}
                >
                  <span className="leading-none">KOMBO</span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    {[1, 2, 3].map((step) => (
                      <span
                        key={step}
                        className={[
                          'h-2 w-2 rounded-full border',
                          step <= activeComboStep
                            ? 'border-gold bg-gold'
                            : 'border-mist/50 bg-transparent',
                        ].join(' ')}
                      />
                    ))}
                  </span>
                </div>
              ) : (
                <p
                  className={[
                    'min-w-0 truncate rounded-sm border px-2 py-1 text-[10px] font-semibold text-center',
                    nearestZone
                      ? 'border-gold bg-midnight text-gold'
                      : 'border-porcelain/20 bg-midnight/85 text-mist',
                  ].join(' ')}
                >
                  {nearestZone ? `Lv ${activeZoneIndex + 1} · A Buka` : 'L Tangkis · R Hindar'}
                </p>
              )}

              <button
                type="button"
                aria-label="R: Hindar cepat"
                disabled={!dashReady}
                onPointerDown={(e) => {
                  e.preventDefault();
                  onDash?.();
                }}
                onClick={(e) => {
                  if (e.detail === 0) onDash?.();
                }}
                className="handheld-shoulder-btn inline-flex min-h-11 shrink-0 flex-col items-center justify-center rounded-tr-xl rounded-tl-sm rounded-b-sm border border-gold/55 bg-midnight px-2.5 text-[10px] font-bold tracking-[0.06em] text-gold active:bg-gold active:text-midnight disabled:opacity-65 select-none touch-none"
              >
                <span className="leading-none">R · HINDAR</span>
                <span className="mt-1 block h-1 w-12 overflow-hidden rounded-full bg-cobalt" aria-hidden="true">
                  <span
                    className="block h-full bg-gold transition-[width] duration-75"
                    style={{ width: `${dashProgress}%` }}
                  />
                </span>
              </button>
            </div>

            {/* Center Row: Classic Nintendo Cross D-Pad (left) + Diagonal B/A Round Buttons (right) */}
            <div className="flex items-center justify-between gap-2 my-auto">
              {/* Classic Cross D-Pad in circular recessed well */}
              <div
                className="rounded-full bg-midnight/35 border border-midnight/60 p-1"
                role="group"
                aria-label="Tombol arah D-Pad"
              >
                <div className="grid grid-cols-3 grid-rows-3 w-[132px] h-[132px]">
                  <span aria-hidden="true" />
                  <button
                    type="button"
                    aria-label="Atas: Lompat"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onJump();
                    }}
                    onClick={(e) => {
                      if (e.detail === 0) onJump();
                    }}
                    className={`handheld-dpad-arm flex items-center justify-center rounded-t-[6px] min-w-[44px] min-h-[44px] ${jumpActive ? 'handheld-dpad-arm-active' : ''}`}
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                      <path d="M8 3L13 11H3L8 3Z" />
                    </svg>
                  </button>
                  <span aria-hidden="true" />

                  <button
                    type="button"
                    aria-label="Kiri: Lari kiri"
                    className={`handheld-dpad-arm flex items-center justify-center rounded-l-[6px] min-w-[44px] min-h-[44px] ${leftActive ? 'handheld-dpad-arm-active' : ''}`}
                    {...holdProps('KeyA')}
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                      <path d="M3 8L11 3V13L3 8Z" />
                    </svg>
                  </button>
                  <div
                    className="flex items-center justify-center bg-midnight border-y border-porcelain/10"
                    aria-hidden="true"
                  >
                    <span className="h-3.5 w-3.5 rounded-full bg-midnight-elevated border border-porcelain/15" />
                  </div>
                  <button
                    type="button"
                    aria-label="Kanan: Lari kanan"
                    className={`handheld-dpad-arm flex items-center justify-center rounded-r-[6px] min-w-[44px] min-h-[44px] ${rightActive ? 'handheld-dpad-arm-active' : ''}`}
                    {...holdProps('KeyD')}
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                      <path d="M13 8L5 13V3L13 8Z" />
                    </svg>
                  </button>

                  <span aria-hidden="true" />
                  <button
                    type="button"
                    aria-label={nearestZone ? `Bawah: Buka ${nearestZone.title}` : 'Bawah: Buka peta level'}
                    onClick={handleHandheldDown}
                    className="handheld-dpad-arm flex items-center justify-center rounded-b-[6px] min-w-[44px] min-h-[44px]"
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                      <path d="M8 13L3 5H13L8 13Z" />
                    </svg>
                  </button>
                  <span aria-hidden="true" />
                </div>
              </div>

              {/* Classic Diagonal B (Jump) & A (Open / Attack) Round Buttons */}
              <div className="flex flex-col items-center">
                <div
                  className="flex items-center gap-3.5 rounded-full bg-midnight/35 border border-midnight/60 px-3 py-2 -rotate-12"
                  role="group"
                  aria-label="Tombol aksi B dan A"
                >
                  <button
                    type="button"
                    aria-label="Tombol B: Lompat atau lompat ganda"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onJump();
                    }}
                    onClick={(e) => {
                      if (e.detail === 0) onJump();
                    }}
                    className={[
                      'handheld-round-btn flex h-[54px] w-[54px] items-center justify-center border-2 font-display text-xl font-bold',
                      jumpActive
                        ? 'handheld-round-btn-active bg-gold border-porcelain text-midnight'
                        : 'bg-midnight border-porcelain/45 text-porcelain',
                    ].join(' ')}
                  >
                    <span className="rotate-12">B</span>
                  </button>

                  <button
                    type="button"
                    aria-label={
                      nearestZone
                        ? `Tombol A: ${nearestZone.promptLabel}`
                        : activeBoss
                          ? `Tombol A: Serang ${activeBoss.name}`
                          : 'Tombol A: Serang bintang emas'
                    }
                    onPointerDown={(e) => {
                      if (!nearestZone) {
                        e.preventDefault();
                        handleHandheldA();
                      }
                    }}
                    onClick={(e) => {
                      if (nearestZone || e.detail === 0) {
                        handleHandheldA();
                      }
                    }}
                    className={[
                      'handheld-round-btn flex h-[56px] w-[56px] items-center justify-center border-2 font-display text-xl font-bold',
                      nearestZone || activeBoss
                        ? 'bg-gold border-porcelain text-midnight'
                        : 'bg-porcelain border-midnight text-midnight',
                    ].join(' ')}
                  >
                    <span className="rotate-12">A</span>
                  </button>
                </div>

                {/* Upright legends below angled B & A domes */}
                <div className="mt-1.5 flex w-full items-center justify-center gap-4 px-1 text-[10px] font-bold tracking-[0.08em]">
                  <span className="text-porcelain whitespace-nowrap">B · LOMPAT</span>
                  <span className={`whitespace-nowrap ${nearestZone || activeBoss ? 'text-gold' : 'text-porcelain'}`}>
                    {nearestZone ? 'A · BUKA' : activeBoss ? 'A · SERANG' : 'A · BINTANG'}
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Row: Classic Angled SELECT / START / JEDA Rubber Pills + Slanted Speaker Grille */}
            <div className="relative flex items-end justify-between gap-2 pt-0.5">
              <div className="flex flex-1 items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenArchive}
                  aria-label="Select: Buka arsip 19 foto"
                  className="handheld-pill-btn inline-flex min-h-11 min-w-[54px] flex-col items-center justify-center gap-1.5"
                >
                  <span className="handheld-pill-bar block h-3 w-11 rounded-full -rotate-12" aria-hidden="true" />
                  <span className="text-[10px] font-bold tracking-[0.1em] text-porcelain">ARSIP</span>
                </button>

                <button
                  type="button"
                  aria-expanded={mapOpen}
                  aria-controls="world-map-drawer"
                  aria-label="Start: Buka peta level"
                  onClick={() => setMapOpen((prev) => !prev)}
                  className="handheld-pill-btn inline-flex min-h-11 min-w-[54px] flex-col items-center justify-center gap-1.5"
                >
                  <span
                    className={[
                      'handheld-pill-bar block h-3 w-11 rounded-full -rotate-12',
                      mapOpen ? '!bg-gold !border-gold' : '',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                  <span className="text-[10px] font-bold tracking-[0.1em] text-gold">PETA</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleMotion}
                  aria-pressed={!motionEnabled}
                  aria-label="Jeda animasi"
                  className="handheld-pill-btn inline-flex min-h-11 min-w-[54px] flex-col items-center justify-center gap-1.5"
                >
                  <span className="handheld-pill-bar block h-3 w-11 rounded-full -rotate-12" aria-hidden="true" />
                  <span className="text-[10px] font-bold tracking-[0.1em] text-mist">JEDA</span>
                </button>

                {canResetWorld && (
                  <button
                    type="button"
                    onClick={onResetProps}
                    aria-label="Susun ulang objek dan bos"
                    className="handheld-pill-btn inline-flex min-h-11 min-w-[54px] flex-col items-center justify-center gap-1.5"
                  >
                    <span className="handheld-pill-bar block h-3 w-11 rounded-full -rotate-12 !border-gold/70" aria-hidden="true" />
                    <span className="text-[10px] font-bold tracking-[0.1em] text-gold">SUSUN</span>
                  </button>
                )}
              </div>

              {/* Iconic Slanted Handheld Speaker Grille */}
              <div
                className="flex shrink-0 items-center gap-1.5 pb-1 pr-0.5 -rotate-[32deg]"
                aria-hidden="true"
              >
                {[0, 1, 2, 3, 4].map((slot) => (
                  <span
                    key={slot}
                    className="block h-7 w-1 rounded-full bg-midnight/85 shadow-[1px_0_0_rgba(184,206,232,0.18)]"
                  />
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Map Teleport Drawer */}
      {mapOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-midnight/75"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setMapOpen(false);
              mapBtnRef.current?.focus();
            }
          }}
        >
          <nav
            id="world-map-drawer"
            aria-label="Peta level dunia"
            className="w-full max-w-sm h-full overflow-y-auto bg-midnight-elevated border-l border-porcelain/20 p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between border-b border-porcelain/15 pb-4">
              <div>
                <p className="font-display text-2xl text-porcelain">Peta Level</p>
                <p className="text-xs text-mist tabular-nums">
                  Bintang {collectedStars.length}/{COLLECTIBLES.length} · Level{' '}
                  {visitedZones.length}/{ZONES.length}
                </p>
              </div>
              <button
                type="button"
                aria-label="Tutup peta level"
                onClick={() => {
                  setMapOpen(false);
                  mapBtnRef.current?.focus();
                }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-porcelain/30 text-porcelain hover:border-gold hover:text-gold"
              >
                <CloseIcon />
              </button>
            </div>

            <ul className="space-y-2">
              {ZONES.map((z) => {
                const isCurrent = z.index === activeZoneIndex;
                const isVisited = visitedZones.includes(z.id);
                return (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setMapOpen(false);
                        onTeleportZone(z.index);
                      }}
                      className={[
                        'w-full min-h-11 flex items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left transition-colors',
                        isCurrent
                          ? 'border-gold bg-cobalt/65 text-porcelain'
                          : 'border-porcelain/15 bg-midnight text-mist hover:border-gold hover:text-porcelain',
                      ].join(' ')}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-gold tabular-nums">
                          {z.shortLabel} · {z.dateLabel}
                        </p>
                        <p className="font-display text-lg text-porcelain leading-tight">
                          {z.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-mist">
                        {isVisited ? <CheckIcon className="h-4 w-4 text-gold" /> : z.hobbyTag}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <p className="mt-auto text-xs text-mist leading-relaxed border-t border-porcelain/15 pt-4">
              Di HP, mainkan lewat konsol Blue Boy: D-Pad untuk berlari dan lompat, B untuk lompat
              ganda, A untuk membuka kenangan atau kembang api, serta Arsip dan Peta di bawah. Di
              laptop, gunakan A/D, W/Spasi, Scroll, dan E.
            </p>
          </nav>
        </div>
      )}
    </>
  );
}
