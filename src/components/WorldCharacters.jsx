export function BoyCharacter({
  isWalking = false,
  isAirborne = false,
  facing = 1,
  className = 'w-16 h-24',
}) {
  return (
    <svg
      viewBox="0 0 64 96"
      className={className}
      style={{
        transform: `scaleX(${facing >= 0 ? 1 : -1})`,
        transformOrigin: 'center bottom',
      }}
      fill="none"
      aria-hidden="true"
    >
      {/* Back leg */}
      <g className={isWalking && !isAirborne ? 'char-leg-back' : ''} style={{ transformOrigin: '28px 62px' }}>
        <rect x="24" y="60" width="9" height="22" rx="4" fill="#182C4D" />
        <rect x="23" y="79" width="14" height="8" rx="3" fill="#F5F2EB" />
        <rect x="23" y="84" width="14" height="3" rx="1" fill="#1A4684" />
      </g>

      {/* Flowing blue-and-gold scarf tail */}
      <path
        d={isAirborne ? 'M26 42 Q12 36 4 46' : isWalking ? 'M26 42 Q12 44 6 52' : 'M26 42 Q17 48 14 58'}
        stroke="#1A4684"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d={isAirborne ? 'M26 42 Q12 36 4 46' : isWalking ? 'M26 42 Q12 44 6 52' : 'M26 42 Q17 48 14 58'}
        stroke="#F0C26B"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeDasharray="4 6"
      />

      {/* Front leg */}
      <g className={isWalking && !isAirborne ? 'char-leg-front' : ''} style={{ transformOrigin: '36px 62px' }}>
        <rect x="32" y="60" width="9" height="22" rx="4" fill="#0E1E38" />
        <rect x="31" y="79" width="15" height="8" rx="3" fill="#F5F2EB" />
        <rect x="31" y="84" width="15" height="3" rx="1" fill="#F0C26B" />
      </g>

      {/* Torso: cream t-shirt matching real photos */}
      <rect x="20" y="39" width="25" height="26" rx="8" fill="#F5EFE3" stroke="#0B1A33" strokeWidth="1.5" />
      {/* Blue scarf collar */}
      <rect x="21" y="38" width="23" height="7" rx="3.5" fill="#1A4684" />

      {/* Arms */}
      <path
        d={isAirborne ? 'M41 44 L54 28' : 'M41 45 L49 58'}
        stroke="#E9C29F"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d={isAirborne ? 'M23 44 L12 30' : 'M23 45 L17 57'}
        stroke="#E9C29F"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Head */}
      <circle cx="33" cy="24" r="14" fill="#F1C9A5" stroke="#0B1A33" strokeWidth="1.5" />
      {/* Short dark hair */}
      <path
        d="M19 22 C19 10, 46 8, 47 21 C44 16, 36 14, 29 16 C25 17, 21 19, 19 22 Z"
        fill="#161D2C"
      />
      {/* Glasses */}
      <rect x="25" y="21" width="9" height="7" rx="2" fill="rgba(255,255,255,0.22)" stroke="#0B1A33" strokeWidth="1.6" />
      <rect x="36" y="21" width="9" height="7" rx="2" fill="rgba(255,255,255,0.22)" stroke="#0B1A33" strokeWidth="1.6" />
      <path d="M34 24.5H36" stroke="#0B1A33" strokeWidth="1.6" />
      {/* Eyes */}
      <circle cx="30" cy="24.5" r="1.4" fill="#0B1A33" />
      <circle cx="40.5" cy="24.5" r="1.4" fill="#0B1A33" />
      {/* Warm smile */}
      <path d="M30.5 31 Q34.5 34.5 38.5 31" stroke="#0B1A33" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function FadiyahCharacter({
  isReunited = false,
  className = 'w-16 h-24',
}) {
  return (
    <div className="relative flex flex-col items-center">
      {isReunited && (
        <div className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-sm border border-gold bg-midnight px-3 py-1.5 text-xs font-semibold text-gold shadow-[0_8px_20px_-8px_rgba(3,9,22,0.85)]">
          21 Desember 2026 · Akhirnya sampai!
        </div>
      )}

      <svg
        viewBox="0 0 68 96"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        {/* Shoes & trousers */}
        <rect x="24" y="66" width="9" height="17" rx="4" fill="#131B29" />
        <rect x="35" y="66" width="9" height="17" rx="4" fill="#131B29" />
        <rect x="20" y="81" width="14" height="7" rx="3" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="1.2" />
        <rect x="33" y="81" width="14" height="7" rx="3" fill="#F5F2EB" stroke="#0B1A33" strokeWidth="1.2" />

        {/* Blue tweed jacket (matches her real 20260131 photos!) */}
        <rect x="19" y="40" width="30" height="30" rx="8" fill="#5D84B5" stroke="#0B1A33" strokeWidth="1.5" />
        <path d="M23 48H45M23 56H45M23 63H45" stroke="#DCE7F5" strokeWidth="1.2" strokeOpacity="0.65" />
        <path d="M29 41V69M39 41V69" stroke="#DCE7F5" strokeWidth="1.2" strokeOpacity="0.5" />
        {/* Gold jacket buttons */}
        <circle cx="34" cy="48" r="1.6" fill="#F0C26B" />
        <circle cx="34" cy="57" r="1.6" fill="#F0C26B" />

        {/* Arm holding warm lantern */}
        <path
          d={isReunited ? 'M21 46 L10 34' : 'M21 46 L12 52'}
          stroke="#5D84B5"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <g transform={isReunited ? 'translate(3 28)' : 'translate(4 47)'}>
          <rect x="0" y="2" width="11" height="13" rx="3" fill="#F0C26B" stroke="#0B1A33" strokeWidth="1.2" />
          <circle cx="5.5" cy="8.5" r="9" fill="rgba(240,194,107,0.28)" />
          <path d="M2 2h7" stroke="#0B1A33" strokeWidth="1.5" />
        </g>

        {/* Waving hand when reunited */}
        <path
          d={isReunited ? 'M47 45 L58 31' : 'M47 46 L53 58'}
          stroke="#5D84B5"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Black hijab drape */}
        <path
          d="M17 24 C17 9, 51 9, 51 24 L53 45 C47 49, 21 49, 15 45 Z"
          fill="#181F2C"
          stroke="#0B1A33"
          strokeWidth="1.2"
        />
        {/* Face */}
        <circle cx="34" cy="25" r="11.5" fill="#F2CAA8" />
        {/* Eyes & warm smile */}
        <circle cx="29.5" cy="24" r="1.5" fill="#0B1A33" />
        <circle cx="38.5" cy="24" r="1.5" fill="#0B1A33" />
        <circle cx="26.5" cy="28" r="2" fill="rgba(220,120,120,0.25)" />
        <circle cx="41.5" cy="28" r="2" fill="rgba(220,120,120,0.25)" />
        <path d="M30.5 29.5 Q34 33 37.5 29.5" stroke="#0B1A33" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
