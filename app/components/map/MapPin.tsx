import { VENUE_GLYPHS, VENUE_TINTS } from '../../lib/constants';

import type { VenueType } from '../../types/venue';
import type { CSSProperties } from 'react';

interface VenuePinProps {
  type: VenueType;
  selected?: boolean;
}

function shapeStyle(type: VenueType): CSSProperties {
  switch (type) {
    case 'cafe':
      return { borderRadius: '50%' };
    case 'store':
      return { borderRadius: 6 };
    case 'pub':
      return { borderRadius: 4, transform: 'rotate(45deg)' };
    case 'library':
      return {
        clipPath: 'polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%)',
        border: 'none',
      };
    case 'club':
      return {
        clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)',
        border: 'none',
      };
    case 'other':
      return {
        clipPath: 'polygon(50% 0,100% 100%,0 100%)',
        border: 'none',
      };
  }
}

export function VenuePin({ type, selected }: VenuePinProps) {
  const tint = VENUE_TINTS[type];
  const glyph = VENUE_GLYPHS[type];
  const shape = shapeStyle(type);

  return (
    <div
      style={{
        width: 30,
        height: 30,
        background: tint,
        border: '1.5px solid var(--color-ink)',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: 11,
        fontWeight: 600,
        color: 'var(--color-ink)',
        boxShadow: '0 2px 4px rgba(31,29,24,0.18), 0 6px 14px -6px rgba(31,29,24,0.25)',
        transition: 'transform 0.18s',
        transform: selected
          ? type === 'pub'
            ? 'rotate(45deg) scale(1.15)'
            : 'scale(1.15)'
          : undefined,
        ...shape,
      }}
    >
      <span style={{ transform: type === 'pub' ? 'rotate(-45deg)' : undefined }}>{glyph}</span>
    </div>
  );
}

interface EventPinProps {
  confirmed: number;
  max: number;
  selected?: boolean;
}

export function EventPin({ confirmed, max, selected }: EventPinProps) {
  const r = 19;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.min(1, confirmed / max) : 0;

  return (
    <div style={{ position: 'relative', width: 44, height: 44 }}>
      {selected && (
        <div
          style={{
            position: 'absolute',
            inset: -10,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(223,82,58,0.22), transparent 70%)',
          }}
        />
      )}
      <svg width={44} height={44} viewBox="0 0 44 44" style={{ position: 'absolute', inset: 0 }}>
        <circle
          cx={22}
          cy={22}
          r={r}
          fill="rgba(255,255,255,0.7)"
          stroke="rgba(31,29,24,0.15)"
          strokeWidth={1}
        />
        <circle
          cx={22}
          cy={22}
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%,-50%)',
          width: 30,
          height: 30,
          borderRadius: '50%',
          background: 'linear-gradient(180deg, var(--color-accent-2), var(--color-accent))',
          border: '1.5px solid var(--color-accent-ink)',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          fontWeight: 700,
          color: '#fff8f4',
        }}
      >
        {confirmed}/{max}
      </div>
    </div>
  );
}
