import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from './utils/gsapSetup.js';
import { getTimeBreakdown } from './utils/countdown.js';
import { ZONES } from './utils/worldData.js';
import { playerXToProgress } from './utils/worldPhysics.js';
import TitleOverlay from './components/TitleOverlay.jsx';
import WorldHud from './components/WorldHud.jsx';
import GameWorld from './components/GameWorld.jsx';
import PortalModal from './components/PortalModal.jsx';
import ArchiveModal from './components/ArchiveModal.jsx';

const STORAGE_STARS = 'fadiyah-2027-stars';
const STORAGE_VISITED = 'fadiyah-2027-visited';
const STORAGE_WISHES = 'fadiyah-2027-wishes';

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
  const [titleOpen, setTitleOpen] = useState(true);
  const [activeZoneIndex, setActiveZoneIndex] = useState(0);
  const [nearestZone, setNearestZone] = useState(null);
  const [activePortalZoneId, setActivePortalZoneId] = useState(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [knockedCount, setKnockedCount] = useState(0);
  const [propsResetKey, setPropsResetKey] = useState(0);

  const [collectedStars, setCollectedStars] = useState(() => readJsonArray(STORAGE_STARS));
  const [visitedZones, setVisitedZones] = useState(() => readJsonArray(STORAGE_VISITED));
  const [wishes, setWishes] = useState(() => readJsonArray(STORAGE_WISHES));
  const [timeState, setTimeState] = useState(() => getTimeBreakdown());

  const activeKeysRef = useRef(new Set());
  const jumpSignalRef = useRef(false);
  const burstSignalRef = useRef(false);
  const [activeKeysSnapshot, setActiveKeysSnapshot] = useState(new Set());

  const modalOpen = Boolean(titleOpen || activePortalZoneId || archiveOpen);

  useEffect(() => {
    const id = window.setInterval(() => setTimeState(getTimeBreakdown()), 1000);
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
  }, [motionEnabled, titleOpen]);

  // Global keyboard controls: A/D run, W/Up/Space jump (double-jump!), E open portal.
  useEffect(() => {
    const runKeys = new Set(['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight']);
    const jumpKeys = new Set(['KeyW', 'ArrowUp', 'Space']);

    const syncKeys = () => setActiveKeysSnapshot(new Set(activeKeysRef.current));

    const onKeyDown = (event) => {
      if (modalOpen) return;
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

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
      } else if (event.code === 'KeyE' && nearestZone) {
        event.preventDefault();
        setActivePortalZoneId(nearestZone.id);
      }
    };

    const onKeyUp = (event) => {
      if (activeKeysRef.current.has(event.code)) {
        activeKeysRef.current.delete(event.code);
        syncKeys();
      }
    };

    const onBlur = () => {
      activeKeysRef.current.clear();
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
  }, [modalOpen, nearestZone]);

  const handleVirtualKey = useCallback((code, isDown) => {
    if (isDown) activeKeysRef.current.add(code);
    else activeKeysRef.current.delete(code);
    setActiveKeysSnapshot(new Set(activeKeysRef.current));
  }, []);

  const handleJump = useCallback(() => {
    jumpSignalRef.current = true;
  }, []);

  const handleActionBurst = useCallback(() => {
    burstSignalRef.current = true;
  }, []);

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

      <TitleOverlay
        isOpen={titleOpen}
        motionEnabled={motionEnabled}
        elapsedDays={timeState.elapsedSinceAnniversary.days}
        onStart={() => setTitleOpen(false)}
      />

      {!titleOpen && (
        <WorldHud
          activeZoneIndex={activeZoneIndex}
          collectedStars={collectedStars}
          visitedZones={visitedZones}
          knockedCount={knockedCount}
          nearestZone={nearestZone}
          activeKeys={activeKeysSnapshot}
          motionEnabled={motionEnabled}
          onToggleMotion={() => setMotionEnabled((prev) => !prev)}
          onTeleportZone={handleTeleportZone}
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenNearest={() => nearestZone && setActivePortalZoneId(nearestZone.id)}
          onVirtualKey={handleVirtualKey}
          onJump={handleJump}
          onActionBurst={handleActionBurst}
          onResetProps={() => setPropsResetKey((k) => k + 1)}
        />
      )}

      <main id="utama">
        <GameWorld
          motionEnabled={motionEnabled}
          isPlaying={!titleOpen}
          modalOpen={modalOpen}
          collectedStars={collectedStars}
          visitedZones={visitedZones}
          activeKeysRef={activeKeysRef}
          jumpSignalRef={jumpSignalRef}
          burstSignalRef={burstSignalRef}
          propsResetKey={propsResetKey}
          onCollectStars={handleCollectStars}
          onZoneChange={setActiveZoneIndex}
          onNearestZoneChange={setNearestZone}
          onOpenZone={setActivePortalZoneId}
          onKnockedCountChange={setKnockedCount}
        />
      </main>

      <PortalModal
        zoneId={activePortalZoneId}
        motionEnabled={motionEnabled}
        timeState={timeState}
        wishes={wishes}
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
