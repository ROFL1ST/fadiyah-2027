import { useEffect, useRef, useState } from 'react';
import { animate, spring } from 'animejs';
import { gsap, spawnPhysicsBurst } from '../utils/gsapSetup.js';
import {
  BOSSES,
  COLLECTIBLES,
  FADIYAH_X,
  OBSTACLES,
  PLATFORMS,
  WORLD_PROPS,
  WORLD_WIDTH,
  ZONES,
  checkCollectibleCollisions,
  findNearestZone,
  getActiveZoneIndex,
} from '../utils/worldData.js';
import {
  COMBO_RESET_WINDOW,
  DASH_COOLDOWN,
  DASH_DURATION,
  DASH_INVULN_DURATION,
  DASH_SPEED,
  MAX_HEARTS,
  STOMP_BOUNCE_VELOCITY,
  checkBossHit,
  checkObstacleHit,
  evaluateGuardResult,
  findActiveBoss,
  getNextComboStep,
  reflectProjectile,
  stepPatrol,
  stepProjectiles,
} from '../utils/combatPhysics.js';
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
import { BossVisual, ObstacleVisual, ProjectileVisual } from './WorldEnemies.jsx';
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
  defeatedBosses = [],
  activeKeysRef,
  jumpSignalRef,
  attackSignalRef,
  guardActiveRef,
  dashSignalRef,
  burstSignalRef,
  propsResetKey,
  onCollectStars,
  onZoneChange,
  onNearestZoneChange,
  onOpenZone,
  onKnockedCountChange,
  onBossDefeated,
  onActiveBossChange,
  onHeartsChange,
  onCombatHudChange,
  onCombatBanner,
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
  const obstacleRefs = useRef({});
  const bossRefs = useRef({});
  const projRefs = useRef({});
  const birdRef = useRef(null);
  const touchSwipeRef = useRef(null);

  // Cached layout measurements updated on resize (zero layout thrashing in RAF loop!)
  const viewportWidthRef = useRef(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const maxScrollRef = useRef(4000);
  const stageRectRef = useRef({ left: 0, bottom: 720, roadH: 112 });
  const camXRef = useRef(0);

  const progressRef = useRef(0);
  const lastProgressRef = useRef(0);
  const playerXRef = useRef(PLAYER_MIN_X);
  const playerYRef = useRef(0);
  const playerVyRef = useRef(0);
  const jumpsLeftRef = useRef(2);
  const facingRef = useRef(1);
  const collectedRef = useRef(collectedStars);
  const defeatedBossesRef = useRef(defeatedBosses);
  const knockedRef = useRef([]);
  const lastZoneRef = useRef(-1);
  const lastNearestRef = useRef(null);
  const lastActiveBossSigRef = useRef('');
  const reunitedFiredRef = useRef(false);

  const patrolStatesRef = useRef({});
  const bossStatesRef = useRef({});
  const projectilesRef = useRef([]);
  const projSeqRef = useRef(0);
  const popupSeqRef = useRef(0);

  const heartsRef = useRef(MAX_HEARTS);
  const invulnTimerRef = useRef(0);
  const knockbackTimerRef = useRef(0);
  const fireCooldownRef = useRef(0);
  const attackAnimTimerRef = useRef(0);
  const comboStepRef = useRef(0);
  const lastAttackTimeRef = useRef(-10);

  const guardEnergyRef = useRef(100);
  const guardOnRef = useRef(false);
  const guardElapsedRef = useRef(0);

  const dashTimerRef = useRef(0);
  const dashInvulnRef = useRef(0);
  const dashCooldownRef = useRef(0);
  const dashDirRef = useRef(1);

  const hitstopRef = useRef(0);
  const shakeTimerRef = useRef(0);
  const wasWalkingRef = useRef(false);
  const wasAirborneRef = useRef(false);
  const lastHudSigRef = useRef('');

  const [nearestId, setNearestId] = useState(null);
  const [isWalking, setIsWalking] = useState(false);
  const [isAirborne, setIsAirborne] = useState(false);
  const [isGuarding, setIsGuarding] = useState(false);
  const [isDashing, setIsDashing] = useState(false);
  const [isAttacking, setIsAttacking] = useState(false);
  const [comboStep, setComboStep] = useState(1);
  const [isHurtBlink, setIsHurtBlink] = useState(false);
  const [facing, setFacing] = useState(1);
  const [reunited, setReunited] = useState(false);
  const [defeatedObsIds, setDefeatedObsIds] = useState([]);
  const [popups, setPopups] = useState([]);
  const [bossHudSnap, setBossHudSnap] = useState(() =>
    BOSSES.reduce((acc, b) => {
      acc[b.id] = { hp: b.maxHp, hitFlash: false, isTelegraphing: false };
      return acc;
    }, {})
  );
  const [projList, setProjList] = useState([]);

  useEffect(() => {
    collectedRef.current = collectedStars;
  }, [collectedStars]);

  useEffect(() => {
    defeatedBossesRef.current = defeatedBosses;
    BOSSES.forEach((b) => {
      if (bossStatesRef.current[b.id]) {
        bossStatesRef.current[b.id].defeated = defeatedBosses.includes(b.id);
      }
    });
  }, [defeatedBosses]);

  // Keep cached layout metrics in sync without querying DOM inside requestAnimationFrame
  useEffect(() => {
    const updateMetrics = () => {
      const vw = screenViewportRef.current?.clientWidth || window.innerWidth;
      viewportWidthRef.current = vw;
      maxScrollRef.current = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const rect = screenViewportRef.current?.getBoundingClientRect();
      stageRectRef.current = {
        left: rect ? rect.left : 0,
        bottom: rect ? rect.bottom : window.innerHeight,
        roadH: window.innerWidth >= 768 ? 112 : 52,
      };
    };

    updateMetrics();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateMetrics) : null;
    if (ro && screenViewportRef.current) ro.observe(screenViewportRef.current);
    window.addEventListener('resize', updateMetrics);
    const t = window.setTimeout(updateMetrics, 250);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', updateMetrics);
      ro?.disconnect();
    };
  }, [motionEnabled, isPlaying]);

  // Reset knockable props, critters, bosses, projectiles, combat resources & hearts
  useEffect(() => {
    knockedRef.current = [];
    onKnockedCountChange?.(0);
    Object.values(propRefs.current).forEach((el) => {
      if (!el) return;
      gsap.set(el, { x: 0, y: 0, rotation: 0, opacity: 1 });
    });

    const nextPatrol = {};
    OBSTACLES.forEach((obs) => {
      nextPatrol[obs.id] = { x: obs.x, dir: -1, defeated: false };
    });
    patrolStatesRef.current = nextPatrol;
    setDefeatedObsIds([]);

    const nextBoss = {};
    const nextSnap = {};
    BOSSES.forEach((b) => {
      nextBoss[b.id] = {
        x: b.x,
        dir: -1,
        hp: b.maxHp,
        fireTimer: b.fireInterval * 0.72,
        telegraphTimer: 0,
        hurtCooldown: 0,
        defeated: propsResetKey === 0 ? defeatedBossesRef.current.includes(b.id) : false,
      };
      nextSnap[b.id] = { hp: b.maxHp, hitFlash: false, isTelegraphing: false };
    });
    bossStatesRef.current = nextBoss;
    setBossHudSnap(nextSnap);

    projectilesRef.current = [];
    setProjList([]);
    setPopups([]);
    heartsRef.current = MAX_HEARTS;
    onHeartsChange?.(MAX_HEARTS);
    guardEnergyRef.current = 100;
    guardOnRef.current = false;
    setIsGuarding(false);
    dashTimerRef.current = 0;
    dashInvulnRef.current = 0;
    dashCooldownRef.current = 0;
    setIsDashing(false);
    invulnTimerRef.current = 0;
    setIsHurtBlink(false);
    lastActiveBossSigRef.current = '';
    lastHudSigRef.current = '';
    onActiveBossChange?.(null);
    onCombatHudChange?.({ guardEnergy: 100, dashReady: true, dashProgress: 100, comboStep: 0 });
  }, [propsResetKey, onKnockedCountChange, onHeartsChange, onActiveBossChange, onCombatHudChange]);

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
          scrub: true,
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

  // Unified 60fps loop with zero per-frame layout reads!
  useEffect(() => {
    if (!isPlaying || !motionEnabled) return undefined;

    let rafId = null;
    let lastTime = performance.now();
    let walkIdleTimer = 0;

    const worldToScreen = (wx, wy) => {
      const sr = stageRectRef.current;
      return {
        x: sr.left + (wx - camXRef.current),
        y: sr.bottom - sr.roadH - wy,
      };
    };

    const spawnPopup = (x, y, text, tone = 'gold') => {
      popupSeqRef.current += 1;
      const id = `pop-${popupSeqRef.current}`;
      setPopups((prev) => [...prev.slice(-3), { id, x, y, text, tone }]);
      window.setTimeout(() => {
        setPopups((prev) => prev.filter((item) => item.id !== id));
      }, 750);
    };

    const triggerJump = () => {
      if (jumpsLeftRef.current <= 0) return;
      playerVyRef.current = JUMP_VELOCITY;
      jumpsLeftRef.current -= 1;
      if (!wasAirborneRef.current) {
        wasAirborneRef.current = true;
        setIsAirborne(true);
      }

      if (playerInnerRef.current) {
        animate(playerInnerRef.current, {
          scaleX: [1.14, 0.88, 1],
          scaleY: [0.84, 1.18, 1],
          duration: 320,
          ease: spring({ bounce: 0.4, duration: 320 }),
        });
      }
      const pt = worldToScreen(playerXRef.current, playerYRef.current + 6);
      spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
        count: 8,
        colors: ['#F5F2EB', '#B8CEE8'],
        minVelocity: 40,
        maxVelocity: 120,
        gravity: 220,
        duration: 0.5,
        size: 4,
      });
    };

    const syncProjList = () => {
      setProjList(projectilesRef.current.map((p) => ({ id: p.id, kind: p.kind, x: p.x, y: p.y })));
    };

    const setBossSnapField = (bossId, patch) => {
      setBossHudSnap((prev) =>
        prev[bossId] ? { ...prev, [bossId]: { ...prev[bossId], ...patch } } : prev
      );
    };

    const damagePlayer = () => {
      if (invulnTimerRef.current > 0 || dashInvulnRef.current > 0) return;
      invulnTimerRef.current = 1.25;
      knockbackTimerRef.current = 0.35;
      shakeTimerRef.current = 0.14;
      setIsHurtBlink(true);

      const nextHearts = heartsRef.current - 1;
      const pt = worldToScreen(playerXRef.current, playerYRef.current + 44);
      spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
        count: 14,
        colors: ['#F5F2EB', '#B8CEE8', '#F0C26B'],
        minVelocity: 70,
        maxVelocity: 210,
        gravity: 340,
        size: 5,
      });
      spawnPopup(playerXRef.current, playerYRef.current + 84, '-1 NYAWA', 'mist');

      if (playerInnerRef.current) {
        animate(playerInnerRef.current, {
          translateX: [-8, 8, -5, 5, 0],
          duration: 300,
          ease: 'outQuad',
        });
      }

      window.scrollTo({
        top: Math.max(0, Math.min(maxScrollRef.current, window.scrollY - 105)),
        behavior: 'auto',
      });

      if (nextHearts <= 0) {
        heartsRef.current = MAX_HEARTS;
        onHeartsChange?.(MAX_HEARTS);
        onCombatBanner?.('Bangkit lagi! Perjuangan 1,5 tahun pantang menyerah.');
      } else {
        heartsRef.current = nextHearts;
        onHeartsChange?.(nextHearts);
      }
    };

    const damageBoss = (boss, amount = 1, label = null) => {
      const state = bossStatesRef.current[boss.id];
      if (!state || state.defeated || state.hurtCooldown > 0) return;

      state.hp = Math.max(0, state.hp - amount);
      state.hurtCooldown = 0.38;
      hitstopRef.current = amount >= 2 ? 0.06 : 0.04;
      shakeTimerRef.current = 0.12;

      const pt = worldToScreen(state.x, boss.height * 0.55);
      spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
        count: state.hp <= 0 ? 36 : amount >= 2 ? 22 : 14,
        colors: ['#F0C26B', '#F5F2EB', '#B8CEE8'],
        minVelocity: 90,
        maxVelocity: state.hp <= 0 ? 340 : 230,
        gravity: 280,
        size: state.hp <= 0 ? 7 : 5,
      });
      spawnPopup(state.x, boss.height + 16, label || `-${amount}`, 'gold');

      const bossEl = bossRefs.current[boss.id];
      if (bossEl) {
        animate(bossEl, {
          scale: [1.08, 0.94, 1],
          duration: 210,
          ease: 'outQuad',
        });
      }

      if (state.hp <= 0) {
        state.defeated = true;
        state.telegraphTimer = 0;
        projectilesRef.current = projectilesRef.current.filter((p) => p.owner !== boss.id);
        syncProjList();
        heartsRef.current = MAX_HEARTS;
        onHeartsChange?.(MAX_HEARTS);
        setBossSnapField(boss.id, { hp: 0, hitFlash: false, isTelegraphing: false });
        onBossDefeated?.(boss.id, boss.victoryText);
        return;
      }

      setBossSnapField(boss.id, { hp: state.hp, hitFlash: true });
      window.setTimeout(() => setBossSnapField(boss.id, { hitFlash: false }), 130);
    };

    const tick = (now) => {
      const rawDt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!modalOpen) {
        // Subtle impact shake decay
        if (shakeTimerRef.current > 0) {
          shakeTimerRef.current = Math.max(0, shakeTimerRef.current - rawDt);
          if (screenViewportRef.current) {
            if (shakeTimerRef.current > 0) {
              const mag = shakeTimerRef.current * 24;
              screenViewportRef.current.style.transform = `translate3d(${(Math.random() - 0.5) * mag}px, ${(Math.random() - 0.5) * mag}px, 0)`;
            } else {
              screenViewportRef.current.style.transform = '';
            }
          }
        }

        // Brief impact hitstop freeze frame for weighty stomps, parries & combo finishers
        if (hitstopRef.current > 0) {
          hitstopRef.current = Math.max(0, hitstopRef.current - rawDt);
          rafId = window.requestAnimationFrame(tick);
          return;
        }

        const dt = rawDt;
        const nowSec = now / 1000;

        if (invulnTimerRef.current > 0) {
          invulnTimerRef.current = Math.max(0, invulnTimerRef.current - dt);
          if (invulnTimerRef.current === 0) setIsHurtBlink(false);
        }
        if (knockbackTimerRef.current > 0) {
          knockbackTimerRef.current = Math.max(0, knockbackTimerRef.current - dt);
        }
        if (fireCooldownRef.current > 0) {
          fireCooldownRef.current = Math.max(0, fireCooldownRef.current - dt);
        }
        if (attackAnimTimerRef.current > 0) {
          attackAnimTimerRef.current = Math.max(0, attackAnimTimerRef.current - dt);
          if (attackAnimTimerRef.current === 0) setIsAttacking(false);
        }
        if (dashCooldownRef.current > 0) {
          dashCooldownRef.current = Math.max(0, dashCooldownRef.current - dt);
        }
        if (dashInvulnRef.current > 0) {
          dashInvulnRef.current = Math.max(0, dashInvulnRef.current - dt);
        }
        if (dashTimerRef.current > 0) {
          dashTimerRef.current = Math.max(0, dashTimerRef.current - dt);
          if (dashTimerRef.current === 0) setIsDashing(false);
        }

        const keys = activeKeysRef.current;
        const moveRight = keys.has('KeyD') || keys.has('ArrowRight');
        const moveLeft = keys.has('KeyA') || keys.has('ArrowLeft');
        const vx = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);

        // Shield Guard & Perfect Parry energy loop
        const wantsGuard = Boolean(guardActiveRef?.current);
        let nextGuard = guardOnRef.current;
        if (wantsGuard && (nextGuard ? guardEnergyRef.current > 0 : guardEnergyRef.current >= 12)) {
          if (!nextGuard) {
            nextGuard = true;
            guardElapsedRef.current = 0;
            setIsGuarding(true);
          } else {
            guardElapsedRef.current += dt;
          }
          guardEnergyRef.current = Math.max(0, guardEnergyRef.current - 32 * dt);
          if (guardEnergyRef.current === 0) {
            nextGuard = false;
            setIsGuarding(false);
          }
        } else {
          if (nextGuard) {
            nextGuard = false;
            setIsGuarding(false);
          }
          guardElapsedRef.current = 0;
          guardEnergyRef.current = Math.min(100, guardEnergyRef.current + 26 * dt);
        }
        guardOnRef.current = nextGuard;

        // Dodge / Invincible Dash impulse
        if (dashSignalRef?.current) {
          dashSignalRef.current = false;
          if (dashCooldownRef.current <= 0) {
            dashDirRef.current = vx !== 0 ? vx : facingRef.current >= 0 ? 1 : -1;
            facingRef.current = dashDirRef.current;
            setFacing(dashDirRef.current);
            dashTimerRef.current = DASH_DURATION;
            dashInvulnRef.current = DASH_INVULN_DURATION;
            dashCooldownRef.current = DASH_COOLDOWN;
            setIsDashing(true);
            const pt = worldToScreen(playerXRef.current, playerYRef.current + 26);
            spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
              count: 8,
              colors: ['#F5F2EB', '#F0C26B'],
              minVelocity: 40,
              maxVelocity: 130,
              gravity: 80,
              duration: 0.35,
              size: 4,
            });
          }
        }

        // Apply horizontal movement (dash overrides normal run speed cleanly)
        if (dashTimerRef.current > 0) {
          window.scrollTo({
            top: Math.max(0, Math.min(maxScrollRef.current, window.scrollY + dashDirRef.current * DASH_SPEED * dt)),
            behavior: 'auto',
          });
        } else if (vx !== 0) {
          const speed = guardOnRef.current ? 320 : 620;
          window.scrollTo({
            top: Math.max(0, Math.min(maxScrollRef.current, window.scrollY + vx * speed * dt)),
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
          const pt = worldToScreen(playerXRef.current, playerYRef.current + 64);
          spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
            count: 18,
            minVelocity: 90,
            maxVelocity: 270,
            gravity: 260,
            size: 6,
          });
        }

        // Single source of truth: progress -> playerX -> cameraX (cached width!)
        const nextPlayerX = progressToPlayerX(progressRef.current);
        const camX = computeCameraX(nextPlayerX, viewportWidthRef.current, WORLD_WIDTH);
        camXRef.current = camX;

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
          if (
            vx === 0 &&
            dashTimerRef.current <= 0 &&
            knockbackTimerRef.current <= 0 &&
            !guardOnRef.current &&
            dir !== facingRef.current
          ) {
            facingRef.current = dir;
            setFacing(dir);
          }
          walkIdleTimer = 0.14;
        } else {
          walkIdleTimer = Math.max(0, walkIdleTimer - dt);
        }
        const walkingNow = vx !== 0 || walkIdleTimer > 0;
        if (walkingNow !== wasWalkingRef.current) {
          wasWalkingRef.current = walkingNow;
          setIsWalking(walkingNow);
        }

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
        const airborneNow = !phys.grounded;
        if (airborneNow !== wasAirborneRef.current) {
          wasAirborneRef.current = airborneNow;
          setIsAirborne(airborneNow);
        }

        if (phys.landed && playerInnerRef.current) {
          animate(playerInnerRef.current, {
            scaleX: [1.18, 1],
            scaleY: [0.82, 1],
            duration: 260,
            ease: spring({ bounce: 0.45, duration: 260 }),
          });
          const pt = worldToScreen(playerXRef.current, 4);
          spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
            count: 7,
            colors: ['#F5F2EB', '#F0C26B'],
            minVelocity: 35,
            maxVelocity: 110,
            gravity: 240,
            duration: 0.45,
            size: 4,
          });
        }

        if (playerWrapRef.current) {
          playerWrapRef.current.style.transform = `translate3d(${playerXRef.current}px, ${-playerYRef.current}px, 0) translateX(-50%)`;
        }

        // Active boss arena check
        const activeBoss = findActiveBoss(playerXRef.current, BOSSES, defeatedBossesRef.current);
        if (activeBoss && (guardOnRef.current || vx === 0) && dashTimerRef.current <= 0) {
          const bState = bossStatesRef.current[activeBoss.id];
          if (bState && !bState.defeated) {
            const bossDir = bState.x >= playerXRef.current ? 1 : -1;
            if (bossDir !== facingRef.current) {
              facingRef.current = bossDir;
              setFacing(bossDir);
            }
          }
        }
        let projChanged = false;

        // 3-Hit Combo Attack: Melee Slash + Fast Golden Star Bolt
        if (attackSignalRef?.current) {
          attackSignalRef.current = false;
          if (fireCooldownRef.current <= 0) {
            const nextStep = getNextComboStep(comboStepRef.current, nowSec - lastAttackTimeRef.current);
            comboStepRef.current = nextStep;
            lastAttackTimeRef.current = nowSec;
            fireCooldownRef.current = nextStep === 3 ? 0.34 : 0.2;
            attackAnimTimerRef.current = 0.19;
            setComboStep(nextStep);
            setIsAttacking(true);

            let aimDir = facingRef.current >= 0 ? 1 : -1;
            if (activeBoss) {
              const bState = bossStatesRef.current[activeBoss.id];
              if (bState && !bState.defeated) {
                aimDir = bState.x >= playerXRef.current ? 1 : -1;
                facingRef.current = aimDir;
                setFacing(aimDir);
              }
            }

            // Immediate close-range melee slash bonus against bosses or critters
            let meleeHitBoss = false;
            for (const boss of BOSSES) {
              const bState = bossStatesRef.current[boss.id];
              if (!bState || bState.defeated) continue;
              const dx = (bState.x - playerXRef.current) * aimDir;
              if (dx >= -18 && dx <= 104 && playerYRef.current <= boss.height + 20) {
                damageBoss(boss, nextStep === 3 ? 2 : 1, nextStep === 3 ? 'KOMBO -2!' : '-1');
                meleeHitBoss = true;
                break;
              }
            }

            if (!meleeHitBoss) {
              projSeqRef.current += 1;
              projectilesRef.current.push({
                id: `p-${projSeqRef.current}`,
                owner: 'player',
                kind: nextStep === 3 ? 'star-combo' : 'star-bolt',
                damage: nextStep === 3 ? 2 : 1,
                x: playerXRef.current + aimDir * 34,
                y: playerYRef.current + 44,
                vx: aimDir * (nextStep === 3 ? 800 : 720),
                vy: 0,
                arc: false,
                age: 0,
                maxAge: 1.35,
              });
              projChanged = true;
            }

            const pt = worldToScreen(playerXRef.current + aimDir * 24, playerYRef.current + 44);
            spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
              count: nextStep === 3 ? 12 : 6,
              colors: ['#F0C26B', '#F5F2EB'],
              minVelocity: 60,
              maxVelocity: nextStep === 3 ? 190 : 130,
              gravity: 110,
              duration: 0.35,
              size: nextStep === 3 ? 5 : 4,
            });
          }
        }

        // Road obstacles & patrolling stompable critters
        const newlyDefeatedObs = [];
        for (const obs of OBSTACLES) {
          const pState = patrolStatesRef.current[obs.id];
          if (!pState || pState.defeated) continue;

          if (obs.stompable && obs.minX != null && obs.maxX != null) {
            const moved = stepPatrol(pState.x, pState.dir, obs.minX, obs.maxX, obs.speed || 68, dt);
            pState.x = moved.x;
            pState.dir = moved.dir;
            const obsEl = obstacleRefs.current[obs.id];
            if (obsEl) {
              obsEl.style.transform = `translate3d(${pState.x}px, 0, 0) translateX(-50%)`;
            }
          }

          const hit = checkObstacleHit(playerXRef.current, playerYRef.current, playerVyRef.current, obs, pState.x);
          if (hit === 'stomp') {
            pState.defeated = true;
            newlyDefeatedObs.push(obs.id);
            playerVyRef.current = STOMP_BOUNCE_VELOCITY;
            jumpsLeftRef.current = 2;
            hitstopRef.current = 0.04;
            spawnPopup(pState.x, 56, 'INJAK!', 'gold');
            const pt = worldToScreen(pState.x, 26);
            spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
              count: 14,
              minVelocity: 80,
              maxVelocity: 220,
              gravity: 280,
              size: 5,
            });
          } else if (hit === 'hurt') {
            damagePlayer();
          }
        }
        if (newlyDefeatedObs.length > 0) {
          setDefeatedObsIds((prev) => [...prev, ...newlyDefeatedObs]);
        }

        // Mini-Boss & Big Boss patrol, wind-up telegraph (! AWAS), projectiles & collisions
        for (const boss of BOSSES) {
          const bState = bossStatesRef.current[boss.id];
          if (!bState || bState.defeated) continue;

          if (bState.hurtCooldown > 0) {
            bState.hurtCooldown = Math.max(0, bState.hurtCooldown - dt);
          }

          const isPhaseTwo = boss.tier === 'big' && bState.hp <= 2;
          const moveSpeed = boss.speed * (bState.telegraphTimer > 0 ? 0.35 : isPhaseTwo ? 1.28 : 1);
          const moved = stepPatrol(bState.x, bState.dir, boss.minX, boss.maxX, moveSpeed, dt);
          bState.x = moved.x;
          bState.dir = moved.dir;

          const bossEl = bossRefs.current[boss.id];
          if (bossEl) {
            bossEl.style.transform = `translate3d(${bState.x}px, 0, 0) translateX(-50%)`;
          }

          if (activeBoss && activeBoss.id === boss.id) {
            if (bState.telegraphTimer > 0) {
              bState.telegraphTimer -= dt;
              if (bState.telegraphTimer <= 0) {
                bState.telegraphTimer = 0;
                setBossSnapField(boss.id, { isTelegraphing: false });
                bState.fireTimer = isPhaseTwo ? 1.38 : boss.fireInterval;
                const toPlayer = playerXRef.current >= bState.x ? 1 : -1;
                projSeqRef.current += 1;
                projectilesRef.current.push({
                  id: `p-${projSeqRef.current}`,
                  owner: boss.id,
                  kind: boss.tier === 'mini' ? 'question-orb' : 'gear-orb',
                  x: bState.x + toPlayer * 38,
                  y: 28,
                  vx: toPlayer * (boss.tier === 'mini' ? 245 : isPhaseTwo ? 305 : 275),
                  vy: 0,
                  arc: false,
                  age: 0,
                  maxAge: 2.8,
                });

                if (isPhaseTwo) {
                  projSeqRef.current += 1;
                  projectilesRef.current.push({
                    id: `p-${projSeqRef.current}`,
                    owner: boss.id,
                    kind: 'gear-orb',
                    x: bState.x + toPlayer * 30,
                    y: 66,
                    vx: toPlayer * 235,
                    vy: 360,
                    arc: true,
                    age: 0,
                    maxAge: 3.1,
                  });
                }
                projChanged = true;
              }
            } else {
              bState.fireTimer -= dt;
              if (bState.fireTimer <= 0) {
                bState.telegraphTimer = boss.telegraphDuration || 0.5;
                setBossSnapField(boss.id, { isTelegraphing: true });
              }
            }
          } else if (bState.telegraphTimer > 0) {
            bState.telegraphTimer = 0;
            setBossSnapField(boss.id, { isTelegraphing: false });
          }

          const hit = checkBossHit(playerXRef.current, playerYRef.current, playerVyRef.current, boss, bState.x);
          if (hit === 'stomp' && bState.hurtCooldown <= 0) {
            playerVyRef.current = STOMP_BOUNCE_VELOCITY;
            jumpsLeftRef.current = 2;
            damageBoss(boss, 1, 'INJAK -1');
          } else if (hit === 'hurt') {
            damagePlayer();
          }
        }

        // Advance projectiles & resolve Parry / Block / Perfect Dodge / Hit
        if (projectilesRef.current.length > 0) {
          const prevLen = projectilesRef.current.length;
          const stepped = stepProjectiles(projectilesRef.current, dt);
          const surviving = [];
          const boltDefeatedObs = [];

          for (const proj of stepped) {
            let consumed = false;
            if (proj.owner === 'player') {
              for (const obs of OBSTACLES) {
                if (!obs.stompable) continue;
                const pState = patrolStatesRef.current[obs.id];
                if (!pState || pState.defeated) continue;
                if (Math.abs(proj.x - pState.x) <= 34 && Math.abs(proj.y - 28) <= 36) {
                  pState.defeated = true;
                  boltDefeatedObs.push(obs.id);
                  consumed = true;
                  spawnPopup(pState.x, 56, 'KENA!', 'gold');
                  break;
                }
              }

              if (!consumed) {
                for (const boss of BOSSES) {
                  const bState = bossStatesRef.current[boss.id];
                  if (!bState || bState.defeated) continue;
                  if (
                    Math.abs(proj.x - bState.x) <= boss.width * 0.5 + 16 &&
                    proj.y <= boss.height + 16
                  ) {
                    const dmg = proj.damage || 1;
                    const lbl =
                      proj.kind === 'reflected-orb'
                        ? 'TANGKIS -2!'
                        : dmg >= 2
                          ? 'KOMBO -2!'
                          : '-1';
                    damageBoss(boss, dmg, lbl);
                    consumed = true;
                    break;
                  }
                }
              }
            } else if (
              Math.abs(proj.x - playerXRef.current) <= 30 &&
              Math.abs(proj.y - (playerYRef.current + 32)) <= 36
            ) {
              if (dashInvulnRef.current > 0) {
                // Perfect Dodge through boss orb!
                fireCooldownRef.current = 0;
                spawnPopup(playerXRef.current, playerYRef.current + 84, 'HINDAR!', 'gold');
                const pt = worldToScreen(proj.x, proj.y);
                spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
                  count: 10,
                  colors: ['#F5F2EB', '#F0C26B'],
                  minVelocity: 70,
                  maxVelocity: 170,
                  gravity: 120,
                  duration: 0.4,
                  size: 4,
                });
                consumed = true;
              } else {
                const guardRes = evaluateGuardResult(guardOnRef.current, guardElapsedRef.current);
                if (guardRes === 'parry') {
                  const bossObj = BOSSES.find((b) => b.id === proj.owner);
                  const bossX = bossObj ? bossStatesRef.current[bossObj.id]?.x ?? bossObj.x : proj.x + 200;
                  surviving.push(reflectProjectile(proj, bossX));
                  guardEnergyRef.current = 100;
                  hitstopRef.current = 0.06;
                  shakeTimerRef.current = 0.12;
                  spawnPopup(playerXRef.current, playerYRef.current + 88, 'TANGKIS!', 'gold');
                  onCombatBanner?.('Tangkisan Sempurna! Proyektil dipantulkan balik!');
                  const pt = worldToScreen(proj.x, proj.y);
                  spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
                    count: 18,
                    colors: ['#F0C26B', '#F5F2EB'],
                    minVelocity: 100,
                    maxVelocity: 240,
                    gravity: 180,
                    duration: 0.45,
                    size: 5,
                  });
                  projChanged = true;
                  continue;
                }
                if (guardRes === 'block') {
                  guardEnergyRef.current = Math.max(0, guardEnergyRef.current - 18);
                  spawnPopup(playerXRef.current, playerYRef.current + 84, 'BLOK!', 'mist');
                  const pt = worldToScreen(proj.x, proj.y);
                  spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
                    count: 8,
                    colors: ['#B8CEE8', '#F5F2EB'],
                    minVelocity: 60,
                    maxVelocity: 150,
                    gravity: 220,
                    duration: 0.35,
                    size: 4,
                  });
                  consumed = true;
                } else {
                  damagePlayer();
                  consumed = true;
                }
              }
            }

            if (!consumed) {
              surviving.push(proj);
              const el = projRefs.current[proj.id];
              if (el) {
                el.style.transform = `translate3d(${proj.x}px, ${-proj.y}px, 0) translateX(-50%)`;
              }
            }
          }

          projectilesRef.current = surviving;
          if (surviving.length !== prevLen) projChanged = true;
          if (boltDefeatedObs.length > 0) {
            setDefeatedObsIds((prev) => [...prev, ...boltDefeatedObs]);
          }
        }

        if (projChanged) syncProjList();

        // Throttled combat HUD updates (5% steps guard, 10% steps dash cooldown, discrete combo step)
        const roundedEnergy = Math.round(guardEnergyRef.current / 5) * 5;
        const dashReadyNow = dashCooldownRef.current <= 0;
        const dashProgress = dashReadyNow
          ? 100
          : Math.round(((DASH_COOLDOWN - dashCooldownRef.current) / DASH_COOLDOWN) * 10) * 10;
        const activeCombo =
          nowSec - lastAttackTimeRef.current <= COMBO_RESET_WINDOW ? comboStepRef.current : 0;
        const hudSig = `${roundedEnergy}:${dashReadyNow}:${dashProgress}:${activeCombo}`;
        if (hudSig !== lastHudSigRef.current) {
          lastHudSigRef.current = hudSig;
          onCombatHudChange?.({
            guardEnergy: roundedEnergy,
            dashReady: dashReadyNow,
            dashProgress,
            comboStep: activeCombo,
          });
        }

        // Sync active boss HUD banner when arena, HP, or attack telegraph changes
        const liveActive = activeBoss && !bossStatesRef.current[activeBoss.id]?.defeated ? activeBoss : null;
        const liveBossState = liveActive ? bossStatesRef.current[liveActive.id] : null;
        const liveHp = liveBossState ? liveBossState.hp : 0;
        const liveTelegraph = liveBossState ? liveBossState.telegraphTimer > 0 : false;
        const bossSig = liveActive ? `${liveActive.id}:${liveHp}:${liveTelegraph ? 1 : 0}` : '';
        if (bossSig !== lastActiveBossSigRef.current) {
          lastActiveBossSigRef.current = bossSig;
          onActiveBossChange?.(
            liveActive
              ? {
                  id: liveActive.id,
                  tier: liveActive.tier,
                  name: liveActive.name,
                  subtitle: liveActive.subtitle,
                  hp: liveHp,
                  maxHp: liveActive.maxHp,
                  isTelegraphing: liveTelegraph,
                }
              : null
          );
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
            const prop = WORLD_PROPS.find((item) => item.id === propId);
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
              if (prop) {
                const pt = worldToScreen(prop.x, 30);
                spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
                  count: 10,
                  minVelocity: 70,
                  maxVelocity: 210,
                  gravity: 340,
                  size: 5,
                });
              }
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
          const pt = worldToScreen(playerXRef.current, playerYRef.current + 44);
          spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
            count: 18,
            minVelocity: 90,
            maxVelocity: 260,
            gravity: 240,
            size: 6,
          });
        }

        // Active Level & exact proximity detection synced directly with playerX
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

        // Reunion burst when the Boy actually reaches Fadiyah at x = 5140
        if (!reunitedFiredRef.current && Math.abs(playerXRef.current - FADIYAH_X) <= 135) {
          reunitedFiredRef.current = true;
          setReunited(true);
          const pt = worldToScreen(FADIYAH_X, 60);
          spawnPhysicsBurst(physicsRef.current, pt.x, pt.y, {
            count: 34,
            minVelocity: 110,
            maxVelocity: 340,
            gravity: 240,
            size: 7,
          });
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
    attackSignalRef,
    guardActiveRef,
    dashSignalRef,
    burstSignalRef,
    onCollectStars,
    onZoneChange,
    onNearestZoneChange,
    onKnockedCountChange,
    onBossDefeated,
    onActiveBossChange,
    onHeartsChange,
    onCombatHudChange,
    onCombatBanner,
  ]);

  const handleSkyClick = (event) => {
    if (!motionEnabled) return;
    if (event.target.closest('button, a')) return;
    spawnPhysicsBurst(physicsRef.current, event.clientX, event.clientY, {
      count: 16,
      minVelocity: 80,
      maxVelocity: 240,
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
      window.scrollTo({
        top: Math.max(0, Math.min(maxScrollRef.current, window.scrollY - dx * 2.2)),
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
              style={{ backgroundColor: '#0B1A33' }}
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

              {/* Live 2D Game LCD Viewport (contain isolates repaints for smooth mobile 60fps) */}
              <div
                ref={screenViewportRef}
                onClick={handleSkyClick}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                className="world-stage-contain relative flex-1 min-h-0 w-full overflow-hidden rounded-[4px] border border-porcelain/20 md:h-full md:rounded-none md:border-0"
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
                        <svg viewBox="0 0 28 28" className="h-6 w-6 md:h-7 md:w-7 text-gold" fill="currentColor">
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
                              ? 'bg-gold'
                              : 'bg-cobalt border-t border-porcelain/40',
                          ].join(' ')}
                          aria-hidden="true"
                        />
                      </div>
                    );
                  })}

                  {/* Road obstacles & patrolling stompable critters */}
                  {OBSTACLES.map((obs) => {
                    if (defeatedObsIds.includes(obs.id)) return null;
                    return (
                      <div
                        key={obs.id}
                        ref={(el) => {
                          obstacleRefs.current[obs.id] = el;
                        }}
                        className="pointer-events-none absolute left-0 z-15 will-change-transform"
                        style={{
                          bottom: 'var(--road-h, 112px)',
                          transform: `translate3d(${obs.x}px, 0, 0) translateX(-50%)`,
                        }}
                        aria-hidden="true"
                      >
                        <ObstacleVisual obstacle={obs} />
                      </div>
                    );
                  })}

                  {/* Mini-Boss (Tuan Ragu) & Big Boss (Raja Waktu 1,5 Tahun) */}
                  {BOSSES.map((boss) => {
                    if (defeatedBosses.includes(boss.id)) return null;
                    const snap = bossHudSnap[boss.id] || {
                      hp: boss.maxHp,
                      hitFlash: false,
                      isTelegraphing: false,
                    };
                    return (
                      <div
                        key={boss.id}
                        ref={(el) => {
                          bossRefs.current[boss.id] = el;
                        }}
                        className="pointer-events-none absolute left-0 z-20 will-change-transform"
                        style={{
                          bottom: 'var(--road-h, 112px)',
                          transform: `translate3d(${boss.x}px, 0, 0) translateX(-50%)`,
                        }}
                        aria-hidden="true"
                      >
                        <BossVisual
                          boss={boss}
                          hp={snap.hp}
                          hitFlash={snap.hitFlash}
                          isTelegraphing={snap.isTelegraphing}
                        />
                      </div>
                    );
                  })}

                  {/* Active projectiles (player Golden Stars, Reflected Orbs & boss orbs) */}
                  {projList.map((proj) => (
                    <div
                      key={proj.id}
                      ref={(el) => {
                        projRefs.current[proj.id] = el;
                      }}
                      className="pointer-events-none absolute left-0 z-30 will-change-transform"
                      style={{
                        bottom: 'var(--road-h, 112px)',
                        transform: `translate3d(${proj.x}px, ${-proj.y}px, 0) translateX(-50%)`,
                      }}
                      aria-hidden="true"
                    >
                      <ProjectileVisual kind={proj.kind} />
                    </div>
                  ))}

                  {/* Floating combat feedback popups */}
                  {popups.map((pop) => (
                    <span
                      key={pop.id}
                      className={[
                        'combat-popup pointer-events-none absolute z-40 rounded-sm border border-midnight px-1.5 py-0.5 text-[11px] font-extrabold whitespace-nowrap',
                        pop.tone === 'gold'
                          ? 'bg-gold text-midnight'
                          : 'bg-midnight text-mist border-mist/50',
                      ].join(' ')}
                      style={{
                        left: `${pop.x}px`,
                        bottom: `calc(${pop.y}px + var(--road-h, 112px))`,
                      }}
                      aria-hidden="true"
                    >
                      {pop.text}
                    </span>
                  ))}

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
                    <div
                      ref={playerInnerRef}
                      className={isHurtBlink ? 'opacity-55 transition-opacity' : ''}
                      style={{ transformOrigin: 'center bottom' }}
                    >
                      <BoyCharacter
                        isWalking={isWalking}
                        isAirborne={isAirborne}
                        isGuarding={isGuarding}
                        isDashing={isDashing}
                        isAttacking={isAttacking}
                        comboStep={comboStep}
                        facing={facing}
                        className="w-17 h-22 md:w-20 md:h-25"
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

            {/* Reserved bottom handheld control deck height on mobile (synced with WorldHud) */}
            <div className="h-[43dvh] min-h-[304px] max-h-[354px] shrink-0 md:hidden" aria-hidden="true" />
          </>
        )}
      </section>
    </div>
  );
}
