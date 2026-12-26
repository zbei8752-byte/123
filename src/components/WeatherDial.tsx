import React from 'react';
import { WEATHER_META, WEATHER_ORDER } from '../data/wardrobeData';
import type { WeatherKey } from '../types/wardrobe';
import { WeatherGlyph } from './OrbitIcons';

interface WeatherDialProps {
  value: WeatherKey;
  onChange: (next: WeatherKey) => void;
}

/**
 * Tactile circular rotary Weather Dial mirroring the vintage dusty-pink instrument panel.
 * Supports clicking any sector button directly or pressing the center knob to step clockwise.
 */
export const WeatherDial: React.FC<WeatherDialProps> = ({ value, onChange }) => {
  const activeIdx = WEATHER_ORDER.indexOf(value);
  const knobRotation = WEATHER_META[value].angleDeg;
  const meta = WEATHER_META[value];

  const handleCycle = () => {
    const next = WEATHER_ORDER[(activeIdx + 1) % WEATHER_ORDER.length];
    onChange(next);
  };

  // Compute wedge coordinates in 220x220 viewBox
  const cx = 110;
  const cy = 110;
  const outerR = 96;
  const innerR = 38;

  const sectorColors: Record<WeatherKey, string> = {
    sunny: '#fff4ec',
    windy: '#e8dff2',
    snowy: '#4b3854',
    rainy: '#5c4666',
    cloudy: '#f6e1ea',
  };

  const sectorIconColors: Record<WeatherKey, string> = {
    sunny: '#965470',
    windy: '#665282',
    snowy: '#f7eefc',
    rainy: '#f7eefc',
    cloudy: '#8f4d6c',
  };

  return (
    <section
      aria-label="天气转盘"
      className="relative flex flex-col items-center select-none"
    >
      {/* Frosted Plaque Header */}
      <div className="enamel-plaque relative z-10 -mb-3 flex items-center gap-2 rounded-full px-4 py-1">
        <span className="rivet-dot" aria-hidden="true" />
        <span className="font-plaque text-[15px] font-semibold tracking-wider text-[#3a2035]">
          天气
        </span>
        <span className="rivet-dot" aria-hidden="true" />
      </div>

      {/* Circular Frosted Pearl-Quartz Housing */}
      <div
        className="relative flex h-[202px] w-[202px] items-center justify-center rounded-full border border-white/80 p-1.5"
        style={{
          background:
            'linear-gradient(145deg, rgba(255,252,254,0.92) 0%, rgba(242,218,230,0.86) 55%, rgba(226,210,242,0.85) 100%)',
          boxShadow:
            'inset 0 2px 4px rgba(255,255,255,0.95), 0 12px 28px rgba(146,84,122,0.18)',
        }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-full border border-[#d4a6be]/70 bg-[#4b3854]">
          <svg
            viewBox="0 0 220 220"
            className="h-full w-full"
            aria-hidden="true"
          >
            <circle cx={cx} cy={cy} r={104} fill="#4b3854" />
            {WEATHER_ORDER.map((key, idx) => {
              const startDeg = idx * 72 - 90 - 36;
              const endDeg = startDeg + 72;
              const sRad = (startDeg * Math.PI) / 180;
              const eRad = (endDeg * Math.PI) / 180;
              const x1 = cx + outerR * Math.cos(sRad);
              const y1 = cy + outerR * Math.sin(sRad);
              const x2 = cx + outerR * Math.cos(eRad);
              const y2 = cy + outerR * Math.sin(eRad);
              const ix1 = cx + innerR * Math.cos(sRad);
              const iy1 = cy + innerR * Math.sin(sRad);
              const ix2 = cx + innerR * Math.cos(eRad);
              const iy2 = cy + innerR * Math.sin(eRad);

              const d = [
                `M ${ix1} ${iy1}`,
                `L ${x1} ${y1}`,
                `A ${outerR} ${outerR} 0 0 1 ${x2} ${y2}`,
                `L ${ix2} ${iy2}`,
                `A ${innerR} ${innerR} 0 0 0 ${ix1} ${iy1}`,
                'Z',
              ].join(' ');

              const isSelected = key === value;
              return (
                <g key={key}>
                  <path
                    d={d}
                    fill={sectorColors[key]}
                    stroke="#ffffff"
                    strokeOpacity="0.65"
                    strokeWidth="2"
                    opacity={isSelected ? 1 : 0.85}
                  />
                  {isSelected && (
                    <path
                      d={`M ${cx + (outerR - 6) * Math.cos(sRad + 0.06)} ${cy + (outerR - 6) * Math.sin(sRad + 0.06)} A ${outerR - 6} ${outerR - 6} 0 0 1 ${cx + (outerR - 6) * Math.cos(eRad - 0.06)} ${cy + (outerR - 6) * Math.sin(eRad - 0.06)}`}
                      fill="none"
                      stroke="#d95284"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  )}
                </g>
              );
            })}

            {Array.from({ length: 20 }).map((_, i) => {
              const deg = i * 18 - 90;
              const rad = (deg * Math.PI) / 180;
              const r1 = 98;
              const r2 = i % 4 === 0 ? 105 : 102;
              return (
                <line
                  key={i}
                  x1={cx + r1 * Math.cos(rad)}
                  y1={cy + r1 * Math.sin(rad)}
                  x2={cx + r2 * Math.cos(rad)}
                  y2={cy + r2 * Math.sin(rad)}
                  stroke="#fff4f9"
                  strokeWidth={i % 4 === 0 ? '1.5' : '0.9'}
                  strokeOpacity="0.65"
                />
              );
            })}
          </svg>

          {WEATHER_ORDER.map((key, idx) => {
            const deg = idx * 72 - 90;
            const rad = (deg * Math.PI) / 180;
            const distPct = 32;
            const left = 50 + distPct * Math.cos(rad);
            const top = 50 + distPct * Math.sin(rad);
            const active = key === value;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange(key)}
                aria-label={`选择天气：${WEATHER_META[key].short}`}
                aria-pressed={active}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  color: sectorIconColors[key],
                }}
                className={`absolute flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284] ${
                  active ? 'scale-115 drop-shadow-[0_1px_2px_rgba(92,42,72,0.28)]' : 'opacity-80 hover:scale-110 hover:opacity-100'
                }`}
              >
                <WeatherGlyph weather={key} className="h-5 w-5" />
              </button>
            );
          })}

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={handleCycle}
              aria-label={`切换下一个天气，当前为${meta.short}`}
              title="点击旋转天气转盘"
              className="ruby-knob pointer-events-auto relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-white/75 transition-transform duration-300 ease-out hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d68d]"
              style={{ transform: `rotate(${knobRotation}deg)` }}
            >
              <span className="h-10 w-10 rounded-full border border-dashed border-white/65" />
              <span
                className="absolute top-1 left-1/2 h-3 w-1.5 -translate-x-1/2 rounded-full bg-white shadow"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Clean Readout Below Dial */}
      <div className="mt-2 flex items-center gap-1.5 rounded-full bg-white/55 px-2.5 py-0.5 text-xs font-medium text-[#3b2235] backdrop-blur-sm">
        <span>{meta.label}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="font-mono-spec text-[11px] text-[#7a4b68]">{meta.tempHint}</span>
      </div>
    </section>
  );
};
