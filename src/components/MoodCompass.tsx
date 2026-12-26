import React from 'react';
import { MOOD_META, MOOD_ORDER } from '../data/wardrobeData';
import type { MoodKey } from '../types/wardrobe';
import { MoodGlyph } from './OrbitIcons';

interface MoodCompassProps {
  value: MoodKey;
  onChange: (next: MoodKey) => void;
  orbitMotion: boolean;
  soundEnabled: boolean;
  velvetLamp: boolean;
  onToggleOrbit: () => void;
  onToggleSound: () => void;
  onToggleLamp: () => void;
}

/**
 * Circular Mood Compass with rotating needle + 3 vintage enamel rocker switches
 * mirroring the upper-right instrument cluster of the reference image.
 */
export const MoodCompass: React.FC<MoodCompassProps> = ({
  value,
  onChange,
  orbitMotion,
  soundEnabled,
  velvetLamp,
  onToggleOrbit,
  onToggleSound,
  onToggleLamp,
}) => {
  const meta = MOOD_META[value];
  const needleAngle = meta.angleDeg;

  const positions: Record<MoodKey, { left: string; top: string }> = {
    sweet: { left: '50%', top: '16%' },
    cool: { left: '84%', top: '50%' },
    happy: { left: '50%', top: '84%' },
    lazy: { left: '16%', top: '50%' },
  };

  return (
    <section
      aria-label="心情罗盘与开关"
      className="relative flex flex-col items-center select-none"
    >
      {/* Frosted Plaque Label */}
      <div className="enamel-plaque relative z-10 -mb-3 ml-2 flex items-center gap-2 self-start rounded-full px-4 py-1">
        <span className="rivet-dot" aria-hidden="true" />
        <span className="font-plaque text-[15px] font-semibold tracking-wider text-[#3a2035]">
          心情
        </span>
        <span className="rivet-dot" aria-hidden="true" />
      </div>

      {/* Compass Housing + Attached Right Switch Bar */}
      <div
        className="relative flex items-center gap-2.5 border border-white/75 p-2 pr-3.5"
        style={{
          borderRadius: '96px 34px 34px 96px',
          background: velvetLamp
            ? 'linear-gradient(145deg, rgba(64,42,84,0.92) 0%, rgba(44,28,62,0.92) 100%)'
            : 'linear-gradient(145deg, rgba(255,250,253,0.9) 0%, rgba(240,218,236,0.86) 58%, rgba(226,210,244,0.86) 100%)',
          boxShadow: velvetLamp
            ? 'inset 0 1px 2px rgba(255,230,248,0.22), 0 12px 26px rgba(6,2,18,0.52)'
            : 'inset 0 2px 4px rgba(255,255,255,0.95), 0 12px 26px rgba(146,84,122,0.16)',
        }}
      >
        {/* Dial Face */}
        <div
          className="relative h-[174px] w-[174px] shrink-0 rounded-full border border-[#d6a8c0]/70"
          style={{
            background:
              'radial-gradient(circle at 46% 36%, #fffcfe 0%, #f8edf4 70%, #ebd8eb 100%)',
            boxShadow: 'inset 0 4px 12px rgba(140,86,120,0.14)',
          }}
        >
          <svg viewBox="0 0 180 180" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <circle cx="90" cy="90" r="82" fill="none" stroke="#9e6d8c" strokeWidth="0.9" strokeDasharray="3 3" strokeOpacity="0.65" />
            <circle cx="90" cy="90" r="54" fill="none" stroke="#9e6d8c" strokeWidth="0.9" strokeOpacity="0.35" />
            <line x1="90" y1="30" x2="90" y2="150" stroke="#9e6d8c" strokeWidth="1" strokeOpacity="0.3" />
            <line x1="30" y1="90" x2="150" y2="90" stroke="#9e6d8c" strokeWidth="1" strokeOpacity="0.3" />
            <line x1="48" y1="48" x2="132" y2="132" stroke="#9e6d8c" strokeWidth="0.8" strokeOpacity="0.22" />
            <line x1="132" y1="48" x2="48" y2="132" stroke="#9e6d8c" strokeWidth="0.8" strokeOpacity="0.22" />

            <g
              transform={`rotate(${needleAngle} 90 90)`}
              style={{ transition: 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <polygon points="90,82 70,90 90,98 110,90" fill="#a283ba" opacity="0.55" />
              <polygon points="82,90 90,34 98,90" fill="#df5a8e" stroke="#ffffff" strokeWidth="1" />
              <polygon points="83,90 90,136 97,90" fill="#634569" stroke="#ffffff" strokeWidth="0.8" />
              <circle cx="90" cy="90" r="7" fill="#f7e8f1" stroke="#8a567a" strokeWidth="1.4" />
              <circle cx="90" cy="90" r="2.6" fill="#523254" />
            </g>
          </svg>

          {MOOD_ORDER.map((key) => {
            const active = key === value;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChange(key)}
                aria-label={`选择心情：${MOOD_META[key].short}`}
                aria-pressed={active}
                title={`${MOOD_META[key].label} — ${MOOD_META[key].hint}`}
                style={{
                  left: positions[key].left,
                  top: positions[key].top,
                }}
                className={`absolute flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284] ${
                  active
                    ? 'scale-110 border-white bg-gradient-to-br from-[#e76296] to-[#a981cf] text-white shadow-[0_4px_12px_rgba(208,92,142,0.38)]'
                    : 'border-[#dfb8cb]/70 bg-white/90 text-[#66415e] hover:scale-105 hover:bg-[#fceaf2]'
                }`}
              >
                <MoodGlyph mood={key} className="h-5 w-5" />
              </button>
            );
          })}
        </div>

        {/* 3 Frosted Side Toggle Switches */}
        <div className="flex flex-col gap-3 pr-0.5">
          {[
            {
              label: '动效',
              title: '切换轨道漂浮动画',
              on: orbitMotion,
              toggle: onToggleOrbit,
              onColor: 'bg-[#e86e9e]',
            },
            {
              label: '音效',
              title: '切换拨盘与八音盒音效',
              on: soundEnabled,
              toggle: onToggleSound,
              onColor: 'bg-[#9b7bc9]',
            },
            {
              label: '夜灯',
              title: '切换日间珠光粉 / 星光夜灯氛围',
              on: velvetLamp,
              toggle: onToggleLamp,
              onColor: 'bg-[#e2c278]',
            },
          ].map((sw) => (
            <button
              key={sw.label}
              type="button"
              role="switch"
              aria-checked={sw.on}
              aria-label={sw.title}
              title={sw.title}
              onClick={sw.toggle}
              className="group flex cursor-pointer flex-col items-center gap-0.5 focus-visible:outline-none"
            >
              <span
                className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 shadow-inner transition-colors ${
                  velvetLamp
                    ? 'border-[#b99ac4]/45 bg-[#261938]'
                    : 'border-[#d6aec2]/75 bg-[#ebd7e4]'
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full border border-white/80 shadow transition-transform duration-150 ${
                    sw.on ? `translate-x-5 ${sw.onColor}` : 'translate-x-0 bg-white'
                  }`}
                />
              </span>
              <span className={`text-[10px] font-semibold tracking-wider ${velvetLamp ? 'text-[#f2e2f6]' : 'text-[#4c2e46]'}`}>
                {sw.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Clean Mood Subtitle */}
      <div className={`mt-2 flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium backdrop-blur-sm ${velvetLamp ? 'bg-white/10 text-[#f5e6f8]' : 'bg-white/55 text-[#3b2235]'}`}>
        <span>{meta.label}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className={`text-[11px] ${velvetLamp ? 'text-[#d8c0e4]' : 'text-[#7a4b68]'}`}>{meta.hint}</span>
      </div>
    </section>
  );
};
