import { memo } from 'react';

export const ObstacleVisual = memo(function ObstacleVisual({ obstacle }) {
  if (obstacle.kind === 'puddle') {
    return (
      <svg viewBox="0 0 72 30" className="h-7 w-16" aria-hidden="true">
        <ellipse cx="36" cy="22" rx="30" ry="7" fill="#1A4684" stroke="#B8CEE8" strokeWidth="1.8" />
        <ellipse cx="30" cy="21" rx="14" ry="3.2" fill="#3B79C9" />
        <path d="M22 14 C22 10, 26 6, 26 6 C26 6, 30 10, 30 14 A4 4 0 1 1 22 14 Z" fill="#B8CEE8" />
        <path d="M44 12 C44 9, 47 6, 47 6 C47 6, 50 9, 50 12 A3 3 0 1 1 44 12 Z" fill="#F5F2EB" />
        <circle cx="36" cy="14" r="2" fill="#F5F2EB" />
      </svg>
    );
  }

  if (obstacle.kind === 'papers') {
    return (
      <svg viewBox="0 0 58 54" className="h-12 w-13" aria-hidden="true">
        <ellipse cx="29" cy="50" rx="22" ry="3.5" fill="rgba(3,9,22,0.42)" />
        <rect x="7" y="34" width="44" height="14" rx="2" fill="#B8CEE8" stroke="#0B1A33" strokeWidth="2" />
        <rect x="10" y="21" width="38" height="15" rx="2" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="2" />
        <rect x="14" y="9" width="30" height="14" rx="2" fill="#1A4684" stroke="#0B1A33" strokeWidth="2" />
        <path d="M16 28 H40 M18 41 H42" stroke="#0B1A33" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        <circle cx="44" cy="10" r="8" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.8" />
        <text x="44" y="14" textAnchor="middle" fill="#0B1A33" fontSize="11" fontWeight="800" fontFamily="Figtree, sans-serif">
          !
        </text>
      </svg>
    );
  }

  if (obstacle.kind === 'barrier') {
    return (
      <svg viewBox="0 0 72 48" className="h-11 w-17" aria-hidden="true">
        <ellipse cx="36" cy="45" rx="28" ry="3" fill="rgba(3,9,22,0.4)" />
        <rect x="14" y="24" width="7" height="20" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="1.4" />
        <rect x="51" y="24" width="7" height="20" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="1.4" />
        <rect x="6" y="8" width="60" height="18" rx="3" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2.2" />
        <path d="M16 8 L24 8 L14 26 L6 26 Z" fill="#0B1A33" />
        <path d="M34 8 L42 8 L32 26 L24 26 Z" fill="#0B1A33" />
        <path d="M52 8 L60 8 L50 26 L42 26 Z" fill="#0B1A33" />
        <circle cx="10" cy="7" r="3.5" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="1.4" />
        <circle cx="62" cy="7" r="3.5" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="1.4" />
      </svg>
    );
  }

  if (obstacle.kind === 'clock') {
    return (
      <svg viewBox="0 0 54 56" className="h-12 w-12" aria-hidden="true">
        <ellipse cx="27" cy="52" rx="16" ry="3.5" fill="rgba(3,9,22,0.42)" />
        <circle cx="13" cy="11" r="7" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2" />
        <circle cx="41" cy="11" r="7" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2" />
        <rect x="16" y="42" width="7" height="9" rx="3" fill="#0B1A33" />
        <rect x="31" y="42" width="7" height="9" rx="3" fill="#0B1A33" />
        <circle cx="27" cy="27" r="19" fill="#1A4684" stroke="#0B1A33" strokeWidth="2.4" />
        <circle cx="27" cy="27" r="14" fill="#F5F2EB" />
        <path d="M18 22 L24 24 M36 22 L30 24" stroke="#0B1A33" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="21" cy="27" r="2.2" fill="#0B1A33" />
        <circle cx="33" cy="27" r="2.2" fill="#0B1A33" />
        <path d="M22 34 Q27 30 32 34" stroke="#0B1A33" strokeWidth="2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 60 54" className="h-12 w-14" aria-hidden="true">
      <ellipse cx="30" cy="51" rx="19" ry="3" fill="rgba(3,9,22,0.38)" />
      <path
        d="M12 36 H48 A10 10 0 0 0 47 16 A13 13 0 0 0 22 14 A10 10 0 0 0 12 36 Z"
        fill="#122647"
        stroke="#B8CEE8"
        strokeWidth="2"
      />
      <path d="M19 22 L26 25 M41 22 L34 25" stroke="#F0C26B" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="23" cy="28" r="2.2" fill="#F5F2EB" />
      <circle cx="37" cy="28" r="2.2" fill="#F5F2EB" />
      <path d="M28 36 L24 44 H30 L27 50 L36 41 H30 L33 36 Z" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.2" />
    </svg>
  );
});

export const BossVisual = memo(function BossVisual({
  boss,
  hp,
  hitFlash = false,
  isTelegraphing = false,
}) {
  const isPhaseTwo = boss.tier === 'big' && hp <= 2;
  const pct = Math.max(0, Math.min(100, Math.round((hp / boss.maxHp) * 100)));

  return (
    <div
      className="relative flex flex-col items-center"
      style={{
        opacity: hitFlash ? 0.65 : 1,
        transform: isTelegraphing ? 'scale(1.05)' : 'scale(1)',
        transition: 'transform 120ms ease, opacity 90ms ease',
      }}
    >
      {/* Clear Attack Wind-Up Telegraph (!) */}
      {isTelegraphing && (
        <div
          className="mb-1 rounded-sm border-2 border-midnight bg-gold px-2 py-0.5 text-[11px] font-extrabold text-midnight"
          aria-hidden="true"
        >
          ! AWAS
        </div>
      )}

      {/* Overhead high-contrast HP bar */}
      <div className="mb-1.5 w-24 md:w-28 rounded-sm border border-gold/80 bg-midnight/95 px-2 py-1">
        <div className="flex items-center justify-between text-[9px] font-bold text-gold tabular-nums">
          <span className="truncate">{boss.tier === 'mini' ? 'MINI BOS' : 'BIG BOS'}</span>
          <span>
            {hp}/{boss.maxHp}
          </span>
        </div>
        <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-xs bg-cobalt">
          <div
            className="h-full bg-gold transition-[width] duration-150"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {boss.tier === 'mini' ? (
        <svg viewBox="0 0 96 106" className="h-22 w-20 md:h-24 md:w-22" aria-hidden="true">
          <ellipse cx="48" cy="99" rx="28" ry="4.5" fill="rgba(3,9,22,0.48)" />
          {isTelegraphing && (
            <circle cx="48" cy="58" r="44" fill="rgba(240,194,107,0.16)" stroke="#F0C26B" strokeWidth="2" strokeDasharray="6 4" />
          )}
          <g transform="rotate(-8 48 26)">
            <rect x="24" y="24" width="48" height="7" rx="3" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2" />
            <rect x="33" y="4" width="30" height="22" rx="3" fill="#0B1A33" stroke="#B8CEE8" strokeWidth="1.8" />
            <rect x="33" y="18" width="30" height="5" fill="#F0C26B" />
          </g>
          <path
            d="M18 76 H78 A18 18 0 0 0 76 42 A22 22 0 0 0 34 36 A18 18 0 0 0 18 76 Z"
            fill={hitFlash ? '#F5F2EB' : '#1A4684'}
            stroke={isTelegraphing ? '#F0C26B' : '#0B1A33'}
            strokeWidth="3"
          />
          <path
            d="M28 74 L24 90 L38 76 M58 76 L68 92 L70 74"
            fill="#122647"
            stroke="#0B1A33"
            strokeWidth="2"
          />
          <path d="M29 48 L43 53 M67 48 L53 53" stroke="#F0C26B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="37" cy="56" r="4" fill="#F5F2EB" />
          <circle cx="38" cy="56" r="2" fill="#0B1A33" />
          <circle cx="59" cy="56" r="4" fill="#F5F2EB" />
          <circle cx="58" cy="56" r="2" fill="#0B1A33" />
          <path d="M32 67 Q40 60 48 66 Q56 60 64 67" stroke="#0B1A33" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <circle cx="78" cy="30" r="10" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2" />
          <text x="78" y="34" textAnchor="middle" fill="#0B1A33" fontSize="13" fontWeight="800" fontFamily="Figtree, sans-serif">
            ?
          </text>
        </svg>
      ) : (
        <svg viewBox="0 0 124 138" className="h-28 w-26 md:h-32 md:w-30" aria-hidden="true">
          <ellipse cx="62" cy="130" rx="38" ry="5.5" fill="rgba(3,9,22,0.52)" />
          {isTelegraphing && (
            <circle cx="62" cy="70" r="56" fill="rgba(240,194,107,0.16)" stroke="#F0C26B" strokeWidth="2.4" strokeDasharray="8 5" />
          )}
          <circle cx="14" cy="70" r="11" fill="#122647" stroke={isPhaseTwo || isTelegraphing ? '#F0C26B' : '#B8CEE8'} strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx="110" cy="70" r="11" fill="#122647" stroke={isPhaseTwo || isTelegraphing ? '#F0C26B' : '#B8CEE8'} strokeWidth="2.5" strokeDasharray="4 3" />
          <path
            d="M34 30 L38 10 L50 22 L62 6 L74 22 L86 10 L90 30 Z"
            fill="#F0C26B"
            stroke="#0B1A33"
            strokeWidth="2.6"
          />
          <rect x="34" y="108" width="18" height="16" rx="5" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2" />
          <rect x="72" y="108" width="18" height="16" rx="5" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2" />
          <circle
            cx="62"
            cy="70"
            r="41"
            fill={hitFlash ? '#F5F2EB' : isPhaseTwo ? '#1A4684' : '#122647'}
            stroke={isPhaseTwo || isTelegraphing ? '#F0C26B' : '#B8CEE8'}
            strokeWidth="3.5"
          />
          <circle cx="62" cy="70" r="32" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="2.4" />
          <path d="M62 42 V48 M62 92 V98 M34 70 H40 M84 70 H90" stroke="#0B1A33" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M44 56 L56 61 M80 56 L68 61" stroke="#0B1A33" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="50" cy="66" r="4" fill={isPhaseTwo ? '#7D4E00' : '#1A4684'} />
          <circle cx="74" cy="66" r="4" fill={isPhaseTwo ? '#7D4E00' : '#1A4684'} />
          <path d="M62 74 L46 84 M62 74 L78 80" stroke="#0B1A33" strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="62" cy="74" r="3.5" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.6" />
          <rect x="42" y="100" width="40" height="12" rx="3" fill="#0B1A33" stroke="#F0C26B" strokeWidth="1.5" />
          <text x="62" y="109" textAnchor="middle" fill="#F0C26B" fontSize="8" fontWeight="800" fontFamily="Figtree, sans-serif">
            1,5 THN
          </text>
        </svg>
      )}
    </div>
  );
});

export const ProjectileVisual = memo(function ProjectileVisual({ kind }) {
  if (kind === 'star-combo') {
    return (
      <svg viewBox="0 0 36 36" className="h-9 w-9" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill="rgba(240,194,107,0.28)" />
        <path
          d="M18 1 L22.5 13.5 L35 18 L22.5 22.5 L18 35 L13.5 22.5 L1 18 L13.5 13.5 Z"
          fill="#F0C26B"
          stroke="#0B1A33"
          strokeWidth="1.8"
        />
        <circle cx="18" cy="18" r="5" fill="#F5F2EB" />
      </svg>
    );
  }

  if (kind === 'reflected-orb') {
    return (
      <svg viewBox="0 0 34 34" className="h-8 w-8" aria-hidden="true">
        <circle cx="17" cy="17" r="15" fill="rgba(240,194,107,0.34)" stroke="#F5F2EB" strokeWidth="1.8" />
        <circle cx="17" cy="17" r="10" fill="#F0C26B" stroke="#0B1A33" strokeWidth="2" />
        <path d="M12 17 L16 21 L22 13" stroke="#0B1A33" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    );
  }

  if (kind === 'star-bolt') {
    return (
      <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
        <circle cx="14" cy="14" r="12" fill="rgba(240,194,107,0.22)" />
        <path
          d="M14 1 L17.5 10.5 L27 14 L17.5 17.5 L14 27 L10.5 17.5 L1 14 L10.5 10.5 Z"
          fill="#F0C26B"
          stroke="#0B1A33"
          strokeWidth="1.6"
        />
        <circle cx="14" cy="14" r="3.5" fill="#F5F2EB" />
      </svg>
    );
  }

  if (kind === 'question-orb') {
    return (
      <svg viewBox="0 0 26 26" className="h-6 w-6" aria-hidden="true">
        <circle cx="13" cy="13" r="11" fill="#0B1A33" stroke="#F0C26B" strokeWidth="2.2" />
        <text x="13" y="17.5" textAnchor="middle" fill="#F0C26B" fontSize="13" fontWeight="800" fontFamily="Figtree, sans-serif">
          ?
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 28 28" className="h-7 w-7" aria-hidden="true">
      <circle cx="14" cy="14" r="11" fill="#1A4684" stroke="#F0C26B" strokeWidth="2.8" strokeDasharray="5 3" />
      <circle cx="14" cy="14" r="4.5" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.6" />
    </svg>
  );
});
