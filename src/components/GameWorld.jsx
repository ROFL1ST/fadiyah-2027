import { useEffect, useRef, useState } from 'react';
import { animate, spring } from 'animejs';
import { gsap, spawnPhysicsBurst } from '../utils/gsapSetup.js';
import {
  COLLECTIBLES,
  FADIYAH_X,
  PLATFORMS,
  WORLD_PROPS,
  WORLD_WIDTH,
  ZONES,
  checkCollectibleCollisions,
  findNearestZone,
  getActiveZoneIndex,
} from '../utils/worldData.js';
import {
  JUMP_VELOCITY,
  PLAYER_MIN_X,
  checkPropCollisions,
  computeCameraX,
  progressToPlayerX,
  stepVerticalPhysics,
} from '../utils/worldPhysics.js';
import { GALLERY_ITEMS } from '../data/memories.js';
import { BoyCharacter, FadiyahCharacter } from './WorldCharacters.jsx';
import {
  FarSkyScenery,
  MidHillsScenery,
  WorldBuildings,
  WorldGround,
  WorldPlatforms,
  WorldPropVisual,
} from './WorldScenery.jsx';
import { CheckIcon } from './Icons.jsx';

const photoByName = (name) => GALLERY_ITEMS.find((item) => item.filename === name);

export default function GameWorld({
  motionEnabled,
  isPlaying,
  modalOpen,
  collectedStars,
  visitedZones,
  activeKeysRef,
  jumpSignalRef,
  burstSignalRef,
  propsResetKey,
  onCollectStars,
  onZoneChange,
  onNearestZoneChange,
  onOpenZone,
  onKnockedCountChange,
}) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const screenViewportRef = useRef(null);
  const skyBgRef = useRef(null);
  const worldTrackRef = useRef(null);
  const farLayerRef = useRef(null);
  const midLayerRef = useRef(null);
  const groundPathRef = useRef(null);
  const playerWrapRef = useRef(null);
  const playerInnerRef = useRef(null);
  const physicsRef = useRef(null);
  const propRefs = useRef({});
  const birdRef = useRef(null);
  const touchSwipeRef = useRef(null);

  const progressRef = useRef(0);
  const lastProgressRef = useRef(0);
  const playerXRef = useRef(PLAYER_MIN_X);
  const playerYRef = useRef(0);
  const playerVyRef = useRef(0);
  const jumpsLeftRef = useRef(2);
  const facingRef = useRef(1);
  const collectedRef = useRef(collectedStars);
  const knockedRef = useRef([]);
  const lastZoneRef = useRef(-1);
  const lastNearestRef = useRef(null);
  const reunitedFiredRef = useRef(false);

  const [nearestId, setNearestId] = useState(null);
  const [isWalking, setIsWalking] = useState(false);
  const [isAirborne, setIsAirborne] = useState(false);
  const [facing, setFacing] = useState(1);
  const [reunited, setReunited] = useState(false);

  useEffect(() => {
    collectedRef.current = collectedStars;
  }, [collectedStars]);

  // Reset knockable physical props ("Susun ulang")
  useEffect(() => {
    knockedRef.current = [];
    onKnockedCountChange?.(0);
    Object.values(propRefs.current).forEach((el) => {
      if (!el) return;
      gsap.set(el, { x: 0, y: 0, rotation: 0, opacity: 1 });
    });
  }, [propsResetKey, onKnockedCountChange]);

  // GSAP ScrollTrigger pinning + smooth Day-to-Night Blue Sky + DrawSVG + MotionPath
  useEffect(() => {
    if (!rootRef.current || !stageRef.current || !worldTrackRef.current) return undefined;

    if (!motionEnabled) {
      gsap.set(
        [worldTrackRef.current, farLayerRef.current, midLayerRef.current],
        { clearProps: 'transform' }
      );
      return undefined;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'game-world-scroll',
          trigger: rootRef.current,
          start: 'top top',
          end: () => `+=${Math.max(3600, WORLD_WIDTH * 0.92)}`,
          pin: stageRef.current,
          scrub: 0.25,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            progressRef.current = self.progress;
          },
        },
      });

      if (groundPathRef.current) {
        tl.fromTo(groundPathRef.current, { drawSVG: '0% 6%' }, { drawSVG: '0% 100%', ease: 'none' }, 0);
      }

      // Smooth Blue Day-to-Night sky transition across the 5 levels
      if (skyBgRef.current) {
        tl.fromTo(
          skyBgRef.current,
          { backgroundColor: '#2E6CB5' },
          { backgroundColor: '#1A4684', ease: 'none' },
          0
        )
          .to(skyBgRef.current, { backgroundColor: '#112A56', ease: 'none' }, 0.45)
          .to(skyBgRef.current, { backgroundColor: '#071226', ease: 'none' }, 0.78);
      }

      // Autonomous golden bird/firefly along a curved Bezier sky path
      if (birdRef.current) {
        gsap.to(birdRef.current, {
          duration: 13,
          repeat: -1,
          ease: 'sine.inOut',
          motionPath: {
            path: '#sky-glide-path',
            align: '#sky-glide-path',
            alignOrigin: [0.5, 0.5],
          },
        });
      }
    }, rootRef);

    return () => ctx.revert();
  }, [motionEnabled]);

  // Unified 60fps loop: Single Source of Truth for playerX, cameraX, parallax, jump, stars & props!
  useEffect(() => {
    if (!isPlaying || !motionEnabled) return undefined;

    let rafId = null;
    let lastTime = performance.now();
    let walkIdleTimer = 0;

    const triggerJump = () => {
      if (jumpsLeftRef.current <= 0) return;
      playerVyRef.current = JUMP_VELOCITY;
      jumpsLeftRef.current -= 1;
      setIsAirborne(true);

      if (playerInnerRef.current) {
        animate(playerInnerRef.current, {
          scaleX: [1.14, 0.88, 1],
          scaleY: [0.84, 1.18, 1],
          duration: 340,
          ease: spring({ bounce: 0.4, duration: 340 }),
        });
      }
      if (playerWrapRef.current) {
        const rect = playerWrapRef.current.getBoundingClientRect();
        spawnPhysicsBurst(
          physicsRef.current,
          rect.left + rect.width / 2,
          rect.bottom - 6,
          { count: 8, colors: ['#F5F2EB', '#B8CEE8'], minVelocity: 40, maxVelocity: 120, gravity: 220, duration: 0.5, size: 4 }
        );
      }
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!modalOpen) {
        const keys = activeKeysRef.current;
        const moveRight = keys.has('KeyD') || keys.has('ArrowRight');
        const moveLeft = keys.has('KeyA') || keys.has('ArrowLeft');
        const vx = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

        if (vx !== 0) {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({
            top: Math.max(0, Math.min(maxScroll, window.scrollY + vx * 620 * dt)),
            behavior: 'auto',
          });
          if (vx !== facingRef.current) {
            facingRef.current = vx;
            setFacing(vx);
          }
        }

        if (jumpSignalRef.current) {
          jumpSignalRef.current = false;
          triggerJump();
        }

        if (burstSignalRef?.current) {
          burstSignalRef.current = false;
          const rect = playerWrapRef.current?.getBoundingClientRect();
          if (rect) {
            spawnPhysicsBurst(physicsRef.current, rect.left + rect.width / 2, rect.top + 8, {
              count: 20,
              minVelocity: 90,
              maxVelocity: 270,
              gravity: 260,
              size: 6,
            });
          }
        }

        // Single source of truth: progress -> playerX -> cameraX (uses actual LCD screen width on mobile!)
        const nextPlayerX = progressToPlayerX(progressRef.current);
        const viewportW = screenViewportRef.current?.clientWidth || window.innerWidth;
        const camX = computeCameraX(nextPlayerX, viewportW, WORLD_WIDTH);

        const scrollDiff = progressRef.current - lastProgressRef.current;
        lastProgressRef.current = progressRef.current;
        playerXRef.current = nextPlayerX;

        if (worldTrackRef.current) {
          worldTrackRef.current.style.transform = `translate3d(${-camX}px, 0, 0)`;
        }
        if (farLayerRef.current) {
          farLayerRef.current.style.transform = `translate3d(${-camX * 0.2}px, 0, 0)`;
        }
        if (midLayerRef.current) {
          midLayerRef.current.style.transform = `translate3d(${-camX * 0.45}px, 0, 0)`;
        }

        if (Math.abs(scrollDiff) > 0.00014) {
          const dir = scrollDiff > 0 ? 1 : -1;
          if (vx === 0 && dir !== facingRef.current) {
            facingRef.current = dir;
            setFacing(dir);
          }
          walkIdleTimer = 0.14;
        } else {
          walkIdleTimer = Math.max(0, walkIdleTimer - dt);
        }
        setIsWalking(vx !== 0 || walkIdleTimer > 0);

        // Vertical jump & platform physics
        const phys = stepVerticalPhysics({
          y: playerYRef.current,
          vy: playerVyRef.current,
          dt,
          playerX: playerXRef.current,
          platforms: PLATFORMS,
        });
        playerYRef.current = phys.y;
        playerVyRef.current = phys.vy;

        if (phys.grounded) {
          jumpsLeftRef.current = 2;
        }
        setIsAirborne(!phys.grounded);

        if (phys.landed && playerInnerRef.current) {
          animate(playerInnerRef.current, {
            scaleX: [1.2, 1],
            scaleY: [0.8, 1],
            duration: 280,
            ease: spring({ bounce: 0.45, duration: 280 }),
          });
          const rect = playerWrapRef.current?.getBoundingClientRect();
          if (rect) {
            spawnPhysicsBurst(
              physicsRef.current,
              rect.left + rect.width / 2,
              rect.bottom - 4,
              { count: 7, colors: ['#F5F2EB', '#F0C26B'], minVelocity: 35, maxVelocity: 110, gravity: 240, duration: 0.45, size: 4 }
            );
          }
        }

        // Boy sits inside worldTrackRef directly at his exact world X coordinate!
        if (playerWrapRef.current) {
          playerWrapRef.current.style.transform = `translate3d(${playerXRef.current}px, ${-playerYRef.current}px, 0) translateX(-50%)`;
        }

        // Bruno Simon knockable world props (including giant 2 0 2 7 blocks!)
        const hitProps = checkPropCollisions(
          playerXRef.current,
          playerYRef.current,
          WORLD_PROPS,
          knockedRef.current
        );
        if (hitProps.length > 0) {
          knockedRef.current = [...knockedRef.current, ...hitProps];
          onKnockedCountChange?.(knockedRef.current.length);
          for (const propId of hitProps) {
            const el = propRefs.current[propId];
            if (el) {
              const dir = facingRef.current >= 0 ? 1 : -1;
              gsap.to(el, {
                duration: 1.05,
                physics2D: {
                  velocity: 260 + Math.random() * 140,
                  angle: dir > 0 ? -42 - Math.random() * 20 : -138 + Math.random() * 20,
                  gravity: 620,
                  friction: 0.02,
                },
                rotation: dir * (210 + Math.random() * 220),
                ease: 'none',
              });
              const r = el.getBoundingClientRect();
              spawnPhysicsBurst(physicsRef.current, r.left + r.width / 2, r.top + r.height / 2, {
                count: 10,
                minVelocity: 70,
                maxVelocity: 210,
                gravity: 340,
                size: 5,
              });
            }
          }
        }

        // Collectible golden stars
        const picked = checkCollectibleCollisions(
          playerXRef.current,
          playerYRef.current,
          COLLECTIBLES,
          collectedRef.current
        );
        if (picked.length > 0) {
          onCollectStars(picked);
          const rect = playerWrapRef.current?.getBoundingClientRect();
          if (rect) {
            spawnPhysicsBurst(
              physicsRef.current,
              rect.left + rect.width / 2,
              rect.top + rect.height / 2,
              { count: 18, minVelocity: 90, maxVelocity: 260, gravity: 240, size: 6 }
            );
          }
        }

        // Active Level & exact proximity detection synced directly with playerX!
        const zIdx = getActiveZoneIndex(playerXRef.current);
        if (zIdx !== lastZoneRef.current) {
          lastZoneRef.current = zIdx;
          onZoneChange(zIdx);
        }

        const nearest = findNearestZone(playerXRef.current, 240);
        const nId = nearest ? nearest.id : null;
        if (nId !== lastNearestRef.current) {
          lastNearestRef.current = nId;
          setNearestId(nId);
          onNearestZoneChange(nearest);
        }

        // Reunion burst when the Boy actually reaches Fadiyah at x = 5140!
        if (!reunitedFiredRef.current && Math.abs(playerXRef.current - FADIYAH_X) <= 135) {
          reunitedFiredRef.current = true;
          setReunited(true);
          const rect = playerWrapRef.current?.getBoundingClientRect();
          if (rect) {
            spawnPhysicsBurst(physicsRef.current, rect.left + 40, rect.top - 20, {
              count: 34,
              minVelocity: 110,
              maxVelocity: 340,
              gravity: 240,
              size: 7,
            });
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [
    isPlaying,
    motionEnabled,
    modalOpen,
    activeKeysRef,
    jumpSignalRef,
    burstSignalRef,
    onCollectStars,
    onZoneChange,
    onNearestZoneChange,
    onKnockedCountChange,
  ]);

  const handleSkyClick = (event) => {
    if (!motionEnabled) return;
    if (event.target.closest('button, a')) return;
    spawnPhysicsBurst(physicsRef.current, event.clientX, event.clientY, {
      count: 18,
      minVelocity: 80,
      maxVelocity: 250,
      gravity: 300,
    });
  };

  // Horizontal touch swipe to walk smoothly on mobile phones
  const handleTouchStart = (event) => {
    if (event.touches.length !== 1) return;
    touchSwipeRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  };

  const handleTouchMove = (event) => {
    if (!motionEnabled || modalOpen || !touchSwipeRef.current || event.touches.length !== 1) return;
    const dx = event.touches[0].clientX - touchSwipeRef.current.x;
    const dy = event.touches[0].clientY - touchSwipeRef.current.y;
    if (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(dx) > 4) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({
        top: Math.max(0, Math.min(maxScroll, window.scrollY - dx * 2.2)),
        behavior: 'auto',
      });
      touchSwipeRef.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }
  };

  const handleTouchEnd = () => {
    touchSwipeRef.current = null;
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <div
        ref={physicsRef}
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        aria-hidden="true"
      />

      <section
        ref={stageRef}
        aria-label="Dunia platformer interaktif Blue Hour"
        className={[
          'relative w-full overflow-hidden text-porcelain select-none',
          motionEnabled
            ? 'h-[100dvh] flex flex-col handheld-shell p-2.5 pb-0 md:block md:bg-none md:bg-transparent md:p-0 md:shadow-none'
            : 'min-h-[100dvh] bg-midnight py-24',
          motionEnabled ? '' : 'motion-paused',
        ].join(' ')}
      >
        {!motionEnabled ? (
          <>
            <div
              ref={skyBgRef}
              className="pointer-events-none absolute inset-0"
              style={{
                backgroundColor: '#0B1A33',
              }}
              aria-hidden="true"
            />
            <div className="relative z-20 mx-auto max-w-5xl px-5 sm:px-8 space-y-6">
              <div className="text-center space-y-2">
                <h2 className="font-display text-3xl sm:text-4xl text-porcelain">
                  Lima Level Dunia <span className="italic text-gold">Blue Hour</span>
                </h2>
                <p className="text-sm text-mist">
                  Mode animasi sedang dijeda. Pilih langsung level mana pun untuk membuka isinya.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {ZONES.map((zone) => {
                  const preview = photoByName(zone.previewFile);
                  const visited = visitedZones.includes(zone.id);
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => onOpenZone(zone.id)}
                      className="group rounded-sm border border-porcelain/25 bg-midnight-elevated p-3 text-left transition-colors hover:border-gold space-y-3"
                    >
                      <div className="overflow-hidden rounded-[2px] bg-midnight">
                        <img
                          src={preview.src}
                          alt={preview.alt}
                          width={preview.width}
                          height={preview.height}
                          className="block w-full aspect-[4/3] object-cover"
                          style={{ objectPosition: preview.objectPosition }}
                        />
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-gold font-semibold tabular-nums">
                          <span>
                            {zone.shortLabel} · {zone.dateLabel}
                          </span>
                          {visited && <CheckIcon className="h-4 w-4 text-gold" />}
                        </div>
                        <p className="font-display text-xl text-porcelain">{zone.title}</p>
                        <p className="text-xs text-mist">{zone.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Mobile Game Boy LCD Bezel Frame (becomes transparent full-bleed on md+ desktop) */}
            <div className="flex-1 min-h-0 flex flex-col rounded-lg rounded-br-[24px] border-2 border-midnight-elevated handheld-bezel p-2 pb-1.5 md:block md:h-full md:rounded-none md:border-0 md:bg-none md:shadow-none md:p-0">
              {/* Reserved strip at top of mobile bezel for WorldHud LCD header bar */}
              <div className="h-8 shrink-0 md:hidden" aria-hidden="true" />

              {/* Live 2D Game LCD Viewport */}
              <div
                ref={screenViewportRef}
                onClick={handleSkyClick}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="relative flex-1 min-h-0 w-full overflow-hidden rounded-[4px] border border-porcelain/20 md:h-full md:rounded-none md:border-0"
              >
                <div
                  ref={skyBgRef}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundColor: '#2E6CB5',
                    backgroundImage:
                      'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, rgba(11,26,51,0.42) 100%)',
                  }}
                  aria-hidden="true"
                />

                {/* Ambient gliding bird/firefly */}
                <svg
                  viewBox="0 0 1200 400"
                  className="pointer-events-none absolute inset-x-0 top-4 md:top-10 h-44 md:h-64 w-full opacity-75"
                  preserveAspectRatio="xMidYMid slice"
                  aria-hidden="true"
                >
                  <path
                    id="sky-glide-path"
                    d="M 80 180 C 320 60, 620 260, 920 110 C 1060 55, 1140 160, 1180 130"
                    fill="none"
                  />
                  <g ref={birdRef}>
                    <circle r="8" fill="rgba(240,194,107,0.28)" />
                    <circle r="3" fill="#F0C26B" />
                  </g>
                </svg>

                <FarSkyScenery layerRef={farLayerRef} />
                <MidHillsScenery layerRef={midLayerRef} />

                {/* World track driven directly by -cameraX */}
                <div
                  ref={worldTrackRef}
                  className="relative z-10 h-full will-change-transform"
                  style={{ width: `${WORLD_WIDTH}px` }}
                >
                  <WorldBuildings />
                  <WorldPlatforms />
                  <WorldGround groundPathRef={groundPathRef} />

                  {/* Collectible golden Stars */}
                  {COLLECTIBLES.map((star, idx) => {
                    if (collectedStars.includes(star.id)) return null;
                    return (
                      <div
                        key={star.id}
                        className="star-float pointer-events-none absolute"
                        style={{
                          left: `${star.x}px`,
                          bottom: `calc(${star.y}px + var(--road-h, 112px))`,
                          animationDelay: `${(idx % 5) * 0.35}s`,
                        }}
                        aria-hidden="true"
                      >
                        <svg
                          viewBox="0 0 28 28"
                          className="h-6 w-6 md:h-7 md:w-7 text-gold drop-shadow-[0_2px_10px_rgba(240,194,107,0.8)]"
                          fill="currentColor"
                        >
                          <path d="M14 2l3.4 7.3 8 1-5.9 5.5 1.6 7.9L14 19.7 6.9 23.7l1.6-7.9L2.6 10.3l8-1z" />
                        </svg>
                      </div>
                    );
                  })}

                  {/* Knockable Bruno Simon style physical props */}
                  {WORLD_PROPS.map((prop) => (
                    <div
                      key={prop.id}
                      ref={(el) => {
                        propRefs.current[prop.id] = el;
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 will-change-transform"
                      style={{
                        left: `${prop.x}px`,
                        bottom: 'var(--road-h, 112px)',
                      }}
                      aria-hidden="true"
                    >
                      <WorldPropVisual prop={prop} />
                    </div>
                  ))}

                  {/* 5 Interactive Photo Billboards mounted above each Level */}
                  {ZONES.map((zone) => {
                    const preview = photoByName(zone.previewFile);
                    const isNear = nearestId === zone.id;
                    const isVisited = visitedZones.includes(zone.id);
                    return (
                      <div
                        key={zone.id}
                        className="absolute -translate-x-1/2 flex flex-col items-center"
                        style={{
                          left: `${zone.x}px`,
                          bottom: 'var(--road-h, 112px)',
                        }}
                      >
                        <span
                          className={[
                            'mb-1 md:mb-2 rounded-sm border px-2 py-0.5 md:px-2.5 md:py-1 text-[10px] md:text-xs font-bold whitespace-nowrap transition-all',
                            isNear
                              ? 'border-midnight bg-gold text-midnight shadow-md'
                              : 'border-porcelain/35 bg-midnight/90 text-porcelain',
                          ].join(' ')}
                        >
                          {isNear
                            ? `[A / E] ${zone.promptLabel}`
                            : `${zone.shortLabel} · ${zone.dateLabel}`}
                        </span>

                        <button
                          type="button"
                          onClick={() => onOpenZone(zone.id)}
                          aria-label={`Buka ${zone.title} (${zone.dateLabel})`}
                          className={[
                            'group w-32 md:w-52 rounded-sm border-2 bg-midnight-elevated p-1.5 md:p-2 text-left transition-transform duration-200',
                            isNear
                              ? 'border-gold scale-105 shadow-[0_18px_40px_-10px_rgba(240,194,107,0.45)]'
                              : 'border-porcelain/40 hover:border-gold hover:scale-[1.03] shadow-xl',
                          ].join(' ')}
                        >
                          <img
                            src={preview.src}
                            alt={preview.alt}
                            width={preview.width}
                            height={preview.height}
                            className="block w-full aspect-[4/3] object-cover rounded-[2px]"
                            style={{ objectPosition: preview.objectPosition }}
                          />
                          <div className="mt-1 md:mt-1.5 flex items-center justify-between gap-1 text-[10px] md:text-[11px]">
                            <span className="font-semibold text-gold truncate">{zone.title}</span>
                            {isVisited && <CheckIcon className="h-3.5 w-3.5 shrink-0 text-gold" />}
                          </div>
                        </button>

                        <span className="h-5 md:h-14 w-2 bg-midnight border-x border-porcelain/20" aria-hidden="true" />
                        <span
                          className={[
                            'h-2 md:h-2.5 w-16 md:w-20 -mb-1 rounded-t-xs transition-colors',
                            isNear
                              ? 'bg-gold shadow-[0_0_16px_rgba(240,194,107,0.8)]'
                              : 'bg-cobalt border-t border-porcelain/40',
                          ].join(' ')}
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}

                  {/* Fadiyah waiting under the 21.12 arch */}
                  <div
                    className="pointer-events-none absolute -translate-x-1/2 z-20"
                    style={{
                      left: `${FADIYAH_X}px`,
                      bottom: 'var(--road-h, 112px)',
                    }}
                  >
                    <FadiyahCharacter isReunited={reunited} className="w-14 h-21 md:w-18 md:h-26" />
                  </div>

                  {/* Playable Boy character moves inside the world coordinate space */}
                  <div
                    ref={playerWrapRef}
                    className="pointer-events-none absolute left-0 z-30 will-change-transform"
                    style={{
                      bottom: 'calc(var(--road-h, 112px) - 2px)',
                      transform: `translate3d(${PLAYER_MIN_X}px, 0px, 0) translateX(-50%)`,
                    }}
                    aria-hidden="true"
                  >
                    <div ref={playerInnerRef} style={{ transformOrigin: 'center bottom' }}>
                      <BoyCharacter
                        isWalking={isWalking}
                        isAirborne={isAirborne}
                        facing={facing}
                        className="w-14 h-21 md:w-16 md:h-24 drop-shadow-[0_10px_14px_rgba(3,9,22,0.55)]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Lower bezel embossed branding strip on mobile */}
              <div className="flex items-center justify-between pt-1.5 px-1 md:hidden" aria-hidden="true">
                <span className="font-display italic text-[11px] font-semibold tracking-wide text-mist">
                  BLUE BOY <span className="text-gold not-italic">21.12</span>
                </span>
                <span className="text-[9px] font-semibold tracking-[0.14em] text-mist">
                  STEREO · 1,5 THN
                </span>
              </div>
            </div>

            {/* Reserved bottom handheld control deck height on mobile (prevents HUD from overlapping LCD) */}
            <div className="h-[41dvh] min-h-[284px] max-h-[336px] shrink-0 md:hidden" aria-hidden="true" />
          </>
        )}
      </section>
    </div>
  );
}
