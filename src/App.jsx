import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './utils/gsapSetup.js';
import { getTimeBreakdown } from './utils/countdown.js';
import { ZONES } from './utils/worldData.js';
import { MAX_HEARTS } from './utils/combatPhysics.js';
import { playerXToProgress } from './utils/worldPhysics.js';
import LoadingScreen from './components/LoadingScreen.jsx';
import TitleOverlay from './components/TitleOverlay.jsx';
import WorldHud from './components/WorldHud.jsx';
import GameWorld from './components/GameWorld.jsx';
import PortalModal from './components/PortalModal.jsx';
import ArchiveModal from './components/ArchiveModal.jsx';

const STORAGE_STARS = 'fadiyah-2027-stars';
const STORAGE_VISITED = 'fadiyah-2027-visited';
const STORAGE_WISHES = 'fadiyah-2027-wishes';
const STORAGE_BOSSES = 'fadiyah-2027-bosses';
const VALID_ZONE_IDS = new Set(ZONES.map((z) => z.id));

function readJsonArray(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [motionEnabled, setMotionEnabled] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return true;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [preloadDone, setPreloadDone] = useState(false);
  const [preloadedVideoUrl, setPreloadedVideoUrl] = useState(null);
  const [titleOpen, setTitleOpen] = useState(true);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [nearestZone, setNearestZone] = useState(null);
  const [activePortalZoneId, setActivePortalZoneId] = useState(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [knockedCount, setKnockedCount] = useState(0);
  const [propsResetKey, setPropsResetKey] = useState(0);

  const [collectedStars, setCollectedStars] = useState(() => readJsonArray(STORAGE_STARS));
  const [visitedZones, setVisitedZones] = useState(() =>
    Array.from(new Set(readJsonArray(STORAGE_VISITED).filter((id) => VALID_ZONE_IDS.has(id))))
  );
  const [wishes, setWishes] = useState(() => readJsonArray(STORAGE_WISHES));
  const [defeatedBosses, setDefeatedBosses] = useState(() => readJsonArray(STORAGE_BOSSES));
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [activeBoss, setActiveBoss] = useState(null);
  const [combatBanner, setCombatBanner] = useState('');
  const [guardPressed, setGuardPressed] = useState(false);
  const [combatHud, setCombatHud] = useState({
    guardEnergy: 100,
    dashReady: true,
    dashProgress: 100,
    comboStep: 0,
  });
  const [timeState, setTimeState] = useState(() => getTimeBreakdown());

  const activeKeysRef = useRef(new Set());
  const jumpSignalRef = useRef(false);
  const attackSignalRef = useRef(false);
  const guardActiveRef = useRef(false);
  const dashSignalRef = useRef(false);
  const burstSignalRef = useRef(false);
  const bannerTimerRef = useRef(null);
  const [activeKeysSnapshot, setActiveKeysSnapshot] = useState(new Set());

  const modalOpen = Boolean(!preloadDone || titleOpen || activePortalZoneId || archiveOpen);

  useEffect(() => {
    return () => {
      if (preloadedVideoUrl) {
        URL.revokeObjectURL(preloadedVideoUrl);
      }
    };
  }, [preloadedVideoUrl]);

  // Update global elapsed days every 60s instead of every 1s so GameWorld never re-renders unnecessarily!
  useEffect(() => {
    const id = window.setInterval(() => setTimeState(getTimeBreakdown()), 60000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STARS, JSON.stringify(collectedStars));
    } catch {
      // Storage unavailable.
    }
  }, [collectedStars]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_VISITED, JSON.stringify(visitedZones));
    } catch {
      // Storage unavailable.
    }
  }, [visitedZones]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_WISHES, JSON.stringify(wishes));
    } catch {
      // Storage unavailable.
    }
  }, [wishes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BOSSES, JSON.stringify(defeatedBosses));
    } catch {
      // Storage unavailable.
    }
  }, [defeatedBosses]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    let resizeTimer = null;
    const onResize = () => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(timer);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
    };
  }, [motionEnabled, preloadDone, titleOpen]);

  // Global keyboard controls: A/D run, W/Up/Space jump, F/J attack, Shift/Q guard/parry, C/K dodge dash, E open portal.
  useEffect(() => {
    const runKeys = new Set(['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight']);
    const jumpKeys = new Set(['KeyW', 'ArrowUp', 'Space']);
    const attackKeys = new Set(['KeyF', 'KeyJ']);
    const guardKeys = new Set(['ShiftLeft', 'ShiftRight', 'KeyQ']);
    const dashKeys = new Set(['KeyC', 'KeyK']);

    const syncKeys = () => setActiveKeysSnapshot(new Set(activeKeysRef.current));

    const onKeyDown = (event) => {
      if (modalOpen) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (jumpKeys.has(event.code) && tag === 'BUTTON') {
        event.target.blur();
      }

      if (runKeys.has(event.code)) {
        event.preventDefault();
        if (!activeKeysRef.current.has(event.code)) {
          activeKeysRef.current.add(event.code);
          syncKeys();
        }
      } else if (jumpKeys.has(event.code)) {
        event.preventDefault();
        if (!event.repeat) {
          jumpSignalRef.current = true;
        }
        activeKeysRef.current.add(event.code);
        syncKeys();
      } else if (attackKeys.has(event.code) && !event.repeat) {
        event.preventDefault();
        attackSignalRef.current = true;
      } else if (guardKeys.has(event.code)) {
        event.preventDefault();
        if (!guardActiveRef.current) {
          guardActiveRef.current = true;
          setGuardPressed(true);
        }
        activeKeysRef.current.add(event.code);
        syncKeys();
      } else if (dashKeys.has(event.code) && !event.repeat) {
        event.preventDefault();
        dashSignalRef.current = true;
      } else if (event.code === 'KeyE') {
        if (nearestZone) {
          event.preventDefault();
          setActivePortalZoneId(nearestZone.id);
        } else if (activeBoss && !event.repeat) {
          event.preventDefault();
          attackSignalRef.current = true;
        }
      }
    };

    const onKeyUp = (event) => {
      if (guardKeys.has(event.code)) {
        guardActiveRef.current = false;
        setGuardPressed(false);
      }
      if (activeKeysRef.current.has(event.code)) {
        activeKeysRef.current.delete(event.code);
        syncKeys();
      }
    };

    const onBlur = () => {
      activeKeysRef.current.clear();
      guardActiveRef.current = false;
      setGuardPressed(false);
      syncKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [modalOpen, nearestZone, activeBoss]);

  const handleVirtualKey = useCallback((code, isDown) => {
    if (isDown) activeKeysRef.current.add(code);
    else activeKeysRef.current.delete(code);
    setActiveKeysSnapshot(new Set(activeKeysRef.current));
  }, []);

  const handleJump = useCallback(() => {
    jumpSignalRef.current = true;
  }, []);

  const handleAttack = useCallback(() => {
    attackSignalRef.current = true;
  }, []);

  const handleGuardChange = useCallback((isDown) => {
    guardActiveRef.current = isDown;
    setGuardPressed(isDown);
  }, []);

  const handleDash = useCallback(() => {
    dashSignalRef.current = true;
  }, []);

  const handleActionBurst = useCallback(() => {
    burstSignalRef.current = true;
  }, []);

  const showCombatBanner = useCallback((message) => {
    if (!message) return;
    setCombatBanner(message);
    if (bannerTimerRef.current) window.clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = window.setTimeout(() => setCombatBanner(''), 3200);
  }, []);

  const handleBossDefeated = useCallback(
    (bossId, victoryText) => {
      setDefeatedBosses((prev) => (prev.includes(bossId) ? prev : [...prev, bossId]));
      setActiveBoss(null);
      showCombatBanner(victoryText);
    },
    [showCombatBanner]
  );

  const handleResetWorld = useCallback(() => {
    setPropsResetKey((k) => k + 1);
    setDefeatedBosses([]);
    setHearts(MAX_HEARTS);
    setActiveBoss(null);
    showCombatBanner('Objek dan bos disusun ulang. Siap bertualang lagi!');
  }, [showCombatBanner]);

  const handleTeleportZone = useCallback(
    (zoneIndex) => {
      const clamped = Math.max(0, Math.min(ZONES.length - 1, zoneIndex));
      const zone = ZONES[clamped];
      if (!zone) return;
      setActiveZoneIndex(clamped);
      if (!motionEnabled) return;

      const st = ScrollTrigger.getById('game-world-scroll');
      const targetProgress = playerXToProgress(zone.x);
      if (st) {
        window.scrollTo({
          top: st.start + (st.end - st.start) * targetProgress,
          behavior: 'smooth',
        });
      }
    },
    [motionEnabled]
  );

  const handleCollectStars = useCallback((ids) => {
    setCollectedStars((prev) => {
      const next = new Set(prev);
      ids.forEach((id) => next.add(id));
      return Array.from(next);
    });
  }, []);

  const handleMarkVisited = useCallback((zoneId) => {
    if (!VALID_ZONE_IDS.has(zoneId)) return;
    setVisitedZones((prev) => (prev.includes(zoneId) ? prev : [...prev, zoneId]));
  }, []);

  const handleAddWish = useCallback((text) => {
    setWishes((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        text,
        createdAt: new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
      },
      ...prev,
    ]);
  }, []);

  const handleRemoveWish = useCallback((id) => {
    setWishes((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <div className="min-h-screen bg-midnight text-porcelain">
      <a
        href="#utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-sm focus:bg-gold focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-midnight"
      >
        Langsung ke permainan
      </a>

      {!preloadDone && (
        <LoadingScreen
          motionEnabled={motionEnabled}
          onComplete={(blobUrl) => {
            if (blobUrl) setPreloadedVideoUrl(blobUrl);
            setPreloadDone(true);
          }}
        />
      )}

      <TitleOverlay
        isOpen={preloadDone && titleOpen}
        motionEnabled={motionEnabled}
        elapsedDays={timeState.elapsedSinceAnniversary.days}
        onStart={() => setTitleOpen(false)}
      />

      {preloadDone && !titleOpen && (
        <WorldHud
          activeZoneIndex={activeZoneIndex}
          collectedStars={collectedStars}
          visitedZones={visitedZones}
          knockedCount={knockedCount}
          defeatedBossCount={defeatedBosses.length}
          hearts={hearts}
          activeBoss={activeBoss}
          combatBanner={combatBanner}
          nearestZone={nearestZone}
          activeKeys={activeKeysSnapshot}
          guardPressed={guardPressed}
          combatHud={combatHud}
          motionEnabled={motionEnabled}
          onToggleMotion={() => setMotionEnabled((prev) => !prev)}
          onTeleportZone={handleTeleportZone}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenNearest={() => nearestZone && setActivePortalZoneId(nearestZone.id)}
          onVirtualKey={handleVirtualKey}
          onJump={handleJump}
          onAttack={handleAttack}
          onGuardChange={handleGuardChange}
          onDash={handleDash}
          onActionBurst={handleActionBurst}
          onResetProps={handleResetWorld}
        />
      )}

      <main id="utama">
        <GameWorld
          motionEnabled={motionEnabled}
          isPlaying={preloadDone && !titleOpen}
          modalOpen={modalOpen}
          collectedStars={collectedStars}
          visitedZones={visitedZones}
          defeatedBosses={defeatedBosses}
          activeKeysRef={activeKeysRef}
          jumpSignalRef={jumpSignalRef}
          attackSignalRef={attackSignalRef}
          guardActiveRef={guardActiveRef}
          dashSignalRef={dashSignalRef}
          burstSignalRef={burstSignalRef}
          propsResetKey={propsResetKey}
          onCollectStars={handleCollectStars}
          onZoneChange={setActiveZoneIndex}
          onNearestZoneChange={setNearestZone}
          onOpenZone={setActivePortalZoneId}
          onKnockedCountChange={setKnockedCount}
          onBossDefeated={handleBossDefeated}
          onActiveBossChange={setActiveBoss}
          onHeartsChange={setHearts}
          onCombatHudChange={setCombatHud}
          onCombatBanner={showCombatBanner}
        />
      </main>

      <PortalModal
        zoneId={activePortalZoneId}
        motionEnabled={motionEnabled}
        timeState={timeState}
        wishes={wishes}
        videoSrc={preloadedVideoUrl}
        onClose={() => setActivePortalZoneId(null)}
        onMarkVisited={handleMarkVisited}
        onOpenArchive={() => setArchiveOpen(true)}
        onAddWish={handleAddWish}
        onRemoveWish={handleRemoveWish}
      />

      <ArchiveModal
        isOpen={archiveOpen}
        motionEnabled={motionEnabled}
        onClose={() => setArchiveOpen(false)}
      />
    </div>
  );
}
