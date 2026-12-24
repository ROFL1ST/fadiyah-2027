import { memo } from 'react';
import { MILEPOSTS, PLATFORMS, SKY_BANNERS, WORLD_WIDTH } from '../utils/worldData.js';

function HotAirBalloon({ x, y, scale = 1, stripe = '#F0C26B', body = '#1A4684' }) {
  return (
    <svg
      viewBox="0 0 80 120"
      className="absolute"
      style={{ left: `${x}px`, top: `${y}%`, width: `${72 * scale}px` }}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="32" fill={body} stroke="#0B1A33" strokeWidth="2.5" />
      <path d="M40 8 C22 20, 22 60, 40 72 C58 60, 58 20, 40 8 Z" fill={stripe} stroke="#0B1A33" strokeWidth="1.5" />
      <path d="M32 70 L48 70 L44 82 L36 82 Z" fill={body} stroke="#0B1A33" strokeWidth="1.5" />
      <path d="M35 82 L34 95 M45 82 L46 95" stroke="#F5F2EB" strokeWidth="1.5" />
      <rect x="31" y="94" width="18" height="14" rx="2" fill="#8C5D2E" stroke="#0B1A33" strokeWidth="2" />
    </svg>
  );
}

export const FarSkyScenery = memo(function FarSkyScenery({ layerRef }) {
  return (
    <div
      ref={layerRef}
      className="pointer-events-none absolute inset-y-0 left-0 w-[2900px]"
      aria-hidden="true"
    >
      {/* Warm morning sun with concentric rings (left morning sky) */}
      <svg
        viewBox="0 0 220 220"
        className="absolute"
        style={{ left: '240px', top: '9%', width: '190px' }}
        fill="none"
      >
        <circle cx="110" cy="110" r="95" fill="#F0C26B" fillOpacity="0.12" />
        <circle cx="110" cy="110" r="68" fill="#F0C26B" fillOpacity="0.22" />
        <circle cx="110" cy="110" r="42" fill="#F0C26B" />
      </svg>

      {/* Lush layered clouds across morning & afternoon */}
      {[
        { x: 60, y: 22, w: 185, o: 0.9 },
        { x: 350, y: 14, w: 145, o: 0.72 },
        { x: 520, y: 31, w: 205, o: 0.85 },
        { x: 780, y: 18, w: 165, o: 0.65 },
        { x: 1020, y: 34, w: 180, o: 0.5 },
        { x: 1290, y: 24, w: 160, o: 0.35 },
      ].map((c, idx) => (
        <svg
          key={idx}
          viewBox="0 0 180 70"
          className="absolute text-porcelain"
          style={{ left: `${c.x}px`, top: `${c.y}%`, width: `${c.w}px`, opacity: c.o }}
          fill="currentColor"
        >
          <path d="M30 60h120a20 20 0 0 0 0-40h-4a28 28 0 0 0-52-10 22 22 0 0 0-38 14A18 18 0 0 0 30 60Z" />
        </svg>
      ))}

      {/* Illustrated Hot Air Balloons (rleonardi.com storybook flair!) */}
      <HotAirBalloon x={460} y={19} scale={0.9} body="#1A4684" stripe="#F0C26B" />
      <HotAirBalloon x={890} y={12} scale={1.08} body="#F5F2EB" stripe="#1A4684" />
      <HotAirBalloon x={1480} y={20} scale={0.85} body="#1E4E8C" stripe="#F0C26B" />

      {/* Cinema night searchlights behind Level 3 */}
      <svg
        viewBox="0 0 420 420"
        className="absolute opacity-22"
        style={{ left: '1120px', top: '8%', width: '420px', height: '420px' }}
        fill="none"
      >
        <path d="M120 420 L40 0 L150 0 Z" fill="#F0C26B" />
        <path d="M290 420 L250 0 L370 0 Z" fill="#B8CEE8" />
      </svg>

      {/* Crescent moon with lunar halo */}
      <svg
        viewBox="0 0 180 180"
        className="absolute text-gold"
        style={{ left: '1760px', top: '9%', width: '150px' }}
        fill="none"
      >
        <circle cx="90" cy="90" r="78" fill="#F0C26B" fillOpacity="0.1" />
        <circle cx="90" cy="90" r="56" fill="#F0C26B" fillOpacity="0.16" />
        <path
          d="M104 38a44 44 0 1 0 32 74 36 36 0 1 1-32-74Z"
          fill="currentColor"
        />
      </svg>

      {/* Connected romantic night sky constellations */}
      <svg
        viewBox="0 0 1100 320"
        className="absolute opacity-70"
        style={{ left: '1400px', top: '12%', width: '1100px' }}
        fill="none"
      >
        <path
          d="M80 140 L150 95 L225 120 L280 70 M150 95 L185 180 L255 195"
          stroke="#B8CEE8"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <path
          d="M520 80 L590 135 L665 110 L740 165 L795 95"
          stroke="#F0C26B"
          strokeOpacity="0.4"
          strokeWidth="1.2"
        />
        <path
          d="M880 175 L945 115 L1020 145 L1065 85"
          stroke="#B8CEE8"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        {[
          [80, 140], [150, 95], [225, 120], [280, 70], [185, 180], [255, 195],
          [520, 80], [590, 135], [665, 110], [740, 165], [795, 95],
          [880, 175], [945, 115], [1020, 145], [1065, 85],
        ].map(([cx, cy], idx) => (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={idx % 3 === 0 ? 3.5 : 2.5}
            fill={idx % 2 === 0 ? '#F0C26B' : '#F5F2EB'}
          />
        ))}
      </svg>

      {/* Twinkling starfield rendered in one single GPU-friendly SVG (56 spans -> 1 node) */}
      <svg
        viewBox="0 0 1800 320"
        className="absolute"
        style={{ left: '1040px', top: '6%', width: '1800px', height: '58%' }}
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {Array.from({ length: 56 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 67) % 1760}
            cy={12 + ((i * 43) % 292)}
            r={i % 3 === 0 ? 2.4 : 1.5}
            fill={i % 4 === 0 ? '#F0C26B' : '#F5F2EB'}
            fillOpacity={0.35 + ((i * 19) % 55) / 100}
          />
        ))}
      </svg>
    </div>
  );
});

export const MidHillsScenery = memo(function MidHillsScenery({ layerRef }) {
  return (
    <div
      ref={layerRef}
      className="pointer-events-none absolute inset-x-0 bottom-[52px] md:bottom-[112px] h-[200px] md:h-[340px] w-[3600px]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 3600 340"
        preserveAspectRatio="none"
        className="h-full w-full"
        fill="none"
      >
        {/* Distant tall mountain & hill silhouettes */}
        <path
          d="M0 340 V220 Q280 90 580 215 T1180 185 T1780 220 V340 Z"
          fill="#2A5E9E"
          fillOpacity="0.58"
        />
        <path
          d="M0 340 V260 Q320 160 680 245 T1360 220 T2080 250 T2880 210 T3600 240 V340 Z"
          fill="#163669"
          fillOpacity="0.92"
        />

        {/* Illustrated park pine trees on morning/afternoon hills */}
        {[120, 220, 440, 620, 810, 940, 1180, 1340].map((tx, i) => (
          <g key={tx} transform={`translate(${tx}, ${225 + (i % 3) * 14})`} fill="#0F2A54">
            <polygon points="18,0 0,42 36,42" />
            <polygon points="18,16 3,52 33,52" />
            <rect x="15" y="50" width="6" height="20" fill="#0B1A33" />
          </g>
        ))}

        {/* Rich Jakarta Night Skyline with Monas-inspired spire */}
        <path
          d="M1740 340 V195 h54 V120 h42 v75 h52 V95 h46 v100 h56 V145 h44 v50 h48 V70 h34 V38 h12 V70 h34 v125 h56 V118 h48 v77 h50 V82 h56 v113 h48 V140 h44 v55 h62 V104 h48 v91 h54 V152 h58 V116 h46 v79 h66 V340 Z"
          fill="#0C1F3E"
        />
        {/* Monas-inspired landmark spire */}
        <g transform="translate(2260, 40)">
          <rect x="16" y="75" width="12" height="175" fill="#122C57" />
          <path d="M8 250 L36 250 L28 190 L16 190 Z" fill="#122C57" />
          <path d="M12 75 L32 75 L27 64 L17 64 Z" fill="#F0C26B" />
          <path d="M22 44 C17 52, 18 62, 22 64 C26 62, 27 52, 22 44 Z" fill="#F0C26B" />
        </g>

        {/* Warm golden skyscraper windows */}
        {[1758, 1854, 1952, 2058, 2170, 2360, 2480, 2595, 2720].map((wx, idx) => (
          <g key={wx} fill="#F0C26B" fillOpacity={0.55 + (idx % 2) * 0.25}>
            <rect x={wx} y={160 + (idx % 3) * 16} width="7" height="9" rx="1" />
            <rect x={wx + 14} y={160 + (idx % 3) * 16} width="7" height="9" rx="1" />
            <rect x={wx} y={182 + (idx % 3) * 16} width="7" height="9" rx="1" />
            <rect x={wx + 14} y={182 + (idx % 3) * 16} width="7" height="9" rx="1" />
            <rect x={wx} y={204 + (idx % 3) * 16} width="7" height="9" rx="1" />
          </g>
        ))}
      </svg>
    </div>
  );
});

export const WorldBuildings = memo(function WorldBuildings() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {/* Bold Illustrated Sky Chapter Banners anchored cleanly in upper sky above each Level */}
      {SKY_BANNERS.map((banner) => (
        <div
          key={banner.id}
          className="absolute top-[5%] md:top-[15%] -translate-x-1/2 text-center px-3"
          style={{ left: `${banner.x}px` }}
        >
          <p className="inline-block rounded-sm bg-midnight/88 border border-gold/45 px-2.5 py-0.5 text-[9px] md:text-xs font-bold tracking-wide text-gold tabular-nums whitespace-nowrap">
            {banner.kicker}
          </p>
          <h2 className="mt-1 md:mt-1.5 font-display text-xl md:text-4xl lg:text-5xl text-porcelain leading-none whitespace-nowrap drop-shadow-[0_4px_18px_rgba(7,18,38,0.85)]">
            {banner.title}
          </h2>
        </div>
      ))}

      <div className="absolute inset-x-0 bottom-[52px] md:bottom-[112px] h-[340px]">
        {/* Level 1: Two-Story Reflective Glass Cafe Pavilion */}
        <svg viewBox="0 0 280 260" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: '340px', width: '270px' }}>
          <rect x="16" y="34" width="248" height="226" rx="4" fill="#1C4E8A" stroke="#0B1A33" strokeWidth="3" />
          <rect x="34" y="56" width="64" height="72" fill="#B8CEE8" fillOpacity="0.68" />
          <rect x="108" y="56" width="64" height="72" fill="#B8CEE8" fillOpacity="0.5" />
          <rect x="182" y="56" width="64" height="72" fill="#B8CEE8" fillOpacity="0.68" />
          {/* Striped awning */}
          <path d="M8 148 h264 l12 24 H-4 Z" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="2.5" />
          {[18, 62, 106, 150, 194, 238].map((sx) => (
            <path key={sx} d={`M${sx} 148 h22 l6 24 h-28 Z`} fill="#1A4684" />
          ))}
          <rect x="106" y="182" width="68" height="78" fill="#0B1A33" />
          {/* Cafe window warm glow */}
          <rect x="34" y="188" width="54" height="44" rx="2" fill="#F0C26B" fillOpacity="0.65" stroke="#0B1A33" strokeWidth="2" />
          <rect x="192" y="188" width="54" height="44" rx="2" fill="#F0C26B" fillOpacity="0.65" stroke="#0B1A33" strokeWidth="2" />
        </svg>

        {/* Level 2: Two-Story Bookshop + Vintage Photo Booth */}
        <svg viewBox="0 0 340 280" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: '1460px', width: '330px' }}>
          <polygon points="10,64 115,12 220,64" fill="#143666" stroke="#0B1A33" strokeWidth="3" />
          <circle cx="115" cy="42" r="13" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2" />
          <rect x="14" y="64" width="202" height="216" fill="#214E87" stroke="#0B1A33" strokeWidth="3" />
          <rect x="32" y="96" width="166" height="104" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="2" />
          {[40, 58, 76, 94, 114, 132, 150, 168].map((bx, i) => (
            <rect
              key={bx}
              x={bx}
              y={122 - (i % 3) * 10}
              width="13"
              height={74 + (i % 3) * 10}
              fill={i % 3 === 0 ? '#1A4684' : i % 3 === 1 ? '#F0C26B' : '#3C70B5'}
              stroke="#0B1A33"
              strokeWidth="1.2"
            />
          ))}
          <rect x="84" y="216" width="60" height="64" fill="#0B1A33" />
          {/* Photo Booth */}
          <rect x="234" y="108" width="90" height="172" rx="6" fill="#F0C26B" stroke="#0B1A33" strokeWidth="3" />
          <rect x="246" y="122" width="66" height="26" rx="3" fill="#0B1A33" />
          <text x="279" y="140" textAnchor="middle" fill="#F0C26B" fontSize="12" fontFamily="Figtree, sans-serif" fontWeight="700">
            FOTO
          </text>
          <rect x="246" y="160" width="66" height="120" fill="#1A4684" />
          <path d="M262 160v120M279 160v120M296 160v120" stroke="#0B1A33" strokeWidth="1.6" strokeOpacity="0.45" />
        </svg>

        {/* Level 3: Towering Art-Deco Midnight Cinema */}
        <svg viewBox="0 0 300 290" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: '2570px', width: '295px' }}>
          <rect x="18" y="64" width="264" height="226" fill="#122647" stroke="#F0C26B" strokeWidth="3" />
          <rect x="50" y="18" width="200" height="52" rx="4" fill="#1A4684" stroke="#F0C26B" strokeWidth="3" />
          {[66, 94, 122, 150, 178, 206, 234].map((cx) => (
            <circle key={cx} cx={cx} cy="44" r="5" fill="#F0C26B" />
          ))}
          <rect x="38" y="98" width="224" height="58" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2.5" />
          <text x="150" y="136" textAnchor="middle" fill="#F0C26B" fontSize="24" fontFamily="Bodoni Moda, serif" fontWeight="700">
            BIOSKOP
          </text>
          <rect x="98" y="188" width="104" height="102" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="2" />
          <path d="M150 188v102" stroke="#B8CEE8" strokeWidth="2" />
          {/* Warm ticket booth window */}
          <rect x="38" y="200" width="44" height="56" rx="3" fill="#F0C26B" fillOpacity="0.72" stroke="#0B1A33" strokeWidth="2" />
          <rect x="218" y="200" width="44" height="56" rx="3" fill="#F0C26B" fillOpacity="0.72" stroke="#0B1A33" strokeWidth="2" />
        </svg>

        {/* Level 4: Illustrated Yellow-and-Blue Jakarta Bus */}
        <svg viewBox="0 0 380 160" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: '3965px', width: '370px' }}>
          <rect x="14" y="24" width="352" height="110" rx="14" fill="#1A4684" stroke="#0B1A33" strokeWidth="3" />
          <rect x="14" y="88" width="352" height="20" fill="#F0C26B" />
          {[32, 102, 172, 242].map((wx) => (
            <rect key={wx} x={wx} y="38" width="58" height="42" rx="5" fill="#B8CEE8" fillOpacity="0.86" stroke="#0B1A33" strokeWidth="2" />
          ))}
          <rect x="312" y="38" width="40" height="42" rx="5" fill="#F0C26B" fillOpacity="0.48" stroke="#0B1A33" strokeWidth="2" />
          {/* Headlight glow */}
          <circle cx="364" cy="116" r="8" fill="#F0C26B" />
          <path d="M372 110 L420 96 L420 134 L372 122 Z" fill="#F0C26B" fillOpacity="0.22" />
          <circle cx="88" cy="134" r="24" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="3" />
          <circle cx="88" cy="134" r="8" fill="#F0C26B" />
          <circle cx="292" cy="134" r="24" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="3" />
          <circle cx="292" cy="134" r="8" fill="#F0C26B" />
        </svg>

        {/* Level 5: Grand 21.12 Celestial Arch + Festive String-Light Garlands */}
        <svg viewBox="0 0 320 270" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: '4820px', width: '320px' }}>
          <path d="M36 270 V135 A124 124 0 0 1 284 135 V270" fill="none" stroke="#F0C26B" strokeWidth="10" />
          <path d="M56 270 V139 A104 104 0 0 1 264 139 V270" fill="none" stroke="#1A4684" strokeWidth="14" />
          <rect x="96" y="18" width="128" height="34" rx="4" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2.5" />
          <text x="160" y="41" textAnchor="middle" fill="#F0C26B" fontSize="16" fontFamily="Figtree, sans-serif" fontWeight="700">
            21 · 12 · 2026
          </text>
        </svg>

        {/* Festive lampion garland strung across Level 5 to 2027 blocks */}
        <svg viewBox="0 0 540 120" className="absolute bottom-[132px]" style={{ left: '5090px', width: '540px' }} fill="none">
          <path d="M0 10 Q135 82 270 18 Q405 82 540 12" stroke="#B8CEE8" strokeOpacity="0.65" strokeWidth="2" />
          {[36, 90, 146, 204, 270, 336, 394, 452, 504].map((gx, idx) => {
            const gy = idx < 4 ? 10 + Math.sin((idx / 4) * Math.PI) * 38 : idx === 4 ? 18 : 14 + Math.sin(((idx - 4) / 5) * Math.PI) * 38;
            return (
              <g key={gx}>
                <circle cx={gx} cy={gy + 12} r="13" fill="#F0C26B" fillOpacity="0.24" />
                <circle cx={gx} cy={gy + 12} r="5.5" fill={idx % 2 === 0 ? '#F0C26B' : '#F5F2EB'} />
              </g>
            );
          })}
        </svg>

        {/* Streetlamps along the avenue */}
        {[260, 960, 1860, 2400, 3220, 4440, 5090, 5620].map((lx) => (
          <svg key={lx} viewBox="0 0 36 170" className="absolute bottom-0 origin-bottom scale-75 md:scale-100" style={{ left: `${lx}px`, width: '36px' }}>
            <rect x="16" y="34" width="4" height="136" fill="#0B1A33" />
            <circle cx="18" cy="24" r="20" fill="rgba(240,194,107,0.24)" />
            <circle cx="18" cy="24" r="7" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.5" />
          </svg>
        ))}
      </div>
    </div>
  );
});

export const WorldPlatforms = memo(function WorldPlatforms() {
  return (
    <>
      {PLATFORMS.map((plat) => {
        const bgClass =
          plat.style === 'books'
            ? 'bg-porcelain border-cobalt text-midnight'
            : plat.style === 'marquee'
              ? 'bg-midnight-elevated border-gold text-gold'
              : plat.style === 'bus'
                ? 'bg-gold border-midnight text-midnight'
                : 'bg-cobalt border-porcelain/75 text-porcelain';

        return (
          <div
            key={plat.id}
            className={[
              'pointer-events-none absolute -translate-x-1/2 rounded-sm border-2 px-3 py-1.5 text-center shadow-[0_12px_24px_-12px_rgba(3,9,22,0.75)]',
              bgClass,
            ].join(' ')}
            style={{
              left: `${plat.x}px`,
              bottom: `calc(${plat.height - 26}px + var(--road-h, 112px))`,
              width: `${plat.width}px`,
              height: '28px',
            }}
            aria-hidden="true"
          >
            <span className="block text-[10px] font-bold leading-none tracking-wide truncate">
              {plat.label}
            </span>
          </div>
        );
      })}
    </>
  );
});

export const WorldGround = memo(function WorldGround({ groundPathRef }) {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[52px] md:h-[112px] border-t-4 border-gold/85"
      style={{
        background: 'linear-gradient(180deg, #16335E 0%, #0B1A33 100%)',
        width: `${WORLD_WIDTH}px`,
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 top-3.5 md:top-7 h-1 md:h-1.5 opacity-45"
        style={{
          backgroundImage: 'repeating-linear-gradient(90deg, #B8CEE8 0px, #B8CEE8 26px, transparent 26px, transparent 58px)',
        }}
      />
      <svg
        viewBox={`0 0 ${WORLD_WIDTH} 20`}
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-0.5 md:top-1 h-3 md:h-4 w-full"
      >
        <path
          ref={groundPathRef}
          d={`M 0 10 H ${WORLD_WIDTH}`}
          stroke="#F0C26B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
      {MILEPOSTS.map((m) => (
        <span
          key={m.x}
          className="absolute top-[22px] md:top-12 -translate-x-1/2 rounded-sm border border-porcelain/25 bg-midnight px-2 md:px-2.5 py-0.5 text-[9px] md:text-[11px] font-bold text-gold tabular-nums whitespace-nowrap"
          style={{ left: `${m.x}px` }}
        >
          {m.label}
        </span>
      ))}
    </div>
  );
});

export const WorldPropVisual = memo(function WorldPropVisual({ prop }) {
  if (prop.kind === 'block') {
    return (
      <div className="flex h-16 w-14 items-center justify-center rounded-sm border-2 border-midnight bg-gold text-midnight font-display text-4xl font-bold shadow-[0_8px_18px_-8px_rgba(3,9,22,0.8)]">
        {prop.label}
      </div>
    );
  }
  if (prop.kind === 'book') {
    return (
      <div className="flex h-12 w-10 flex-col justify-between rounded-[2px] border-2 border-midnight bg-porcelain p-1.5 shadow-md">
        <span className="h-1.5 w-full bg-cobalt rounded-xs" />
        <span className="h-1 w-4/5 bg-gold-deep rounded-xs" />
        <span className="h-1.5 w-full bg-cobalt rounded-xs" />
      </div>
    );
  }
  if (prop.kind === 'popcorn') {
    return (
      <svg viewBox="0 0 42 52" className="h-13 w-10" aria-hidden="true">
        <circle cx="13" cy="12" r="7" fill="#F5F2EB" />
        <circle cx="22" cy="9" r="8" fill="#F0C26B" />
        <circle cx="30" cy="13" r="6.5" fill="#F5F2EB" />
        <path d="M7 18h28l-4 32H11Z" fill="#1A4684" stroke="#0B1A33" strokeWidth="2" />
        <path d="M15 18l1 32M27 18l-1 32" stroke="#F5F2EB" strokeWidth="4" />
      </svg>
    );
  }
  if (prop.kind === 'vase') {
    return (
      <svg viewBox="0 0 42 52" className="h-13 w-10" aria-hidden="true">
        <path d="M14 8h14l-2 10c8 6 10 18 4 30H12C6 36 8 24 16 18Z" fill="#3D70B2" stroke="#0B1A33" strokeWidth="2" />
        <path d="M12 31h18" stroke="#F5F2EB" strokeWidth="3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 40 44" className="h-11 w-10" aria-hidden="true">
      <rect x="8" y="10" width="24" height="30" rx="3" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="2" />
      <rect x="6" y="6" width="28" height="6" rx="2" fill="#1A4684" stroke="#0B1A33" strokeWidth="1.5" />
      <rect x="8" y="20" width="24" height="9" fill="#F0C26B" />
    </svg>
  );
});
