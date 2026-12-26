import React from 'react';

interface EnergyGaugeProps {
  value: number; // 0–100
  onChange: (next: number) => void;
}

/**
 * Semicircular analog Social Energy pressure gauge with heart needle pivot.
 * Supports both direct range slider control and quick preset buttons.
 */
export const EnergyGauge: React.FC<EnergyGaugeProps> = ({ value, onChange }) => {
  // Map 0..100 to -80deg..+80deg
  const needleAngle = -80 + (value / 100) * 160;
  const moodLabel =
    value < 30 ? '节能独处' : value < 65 ? '温和营业' : '闪耀满格';

  return (
    <section
      aria-label="社交能量仪表"
      className="relative flex flex-col items-center select-none"
    >
      {/* Frosted Plaque Label */}
      <div className="enamel-plaque relative z-10 -mb-2.5 flex items-center gap-2 rounded-full px-3.5 py-1">
        <span className="rivet-dot" aria-hidden="true" />
        <span className="font-plaque text-[14px] font-semibold tracking-wider text-[#3a2035]">
          社交能量
        </span>
        <span className="rivet-dot" aria-hidden="true" />
      </div>

      {/* Arch Porcelain-Glass Pressure Dial Housing */}
      <div className="enamel-plaque w-[206px] rounded-t-[96px] rounded-b-2xl px-3 pt-4 pb-3">
        <div className="relative mx-auto h-[94px] w-[176px]">
          <svg viewBox="0 0 180 102" className="h-full w-full" aria-hidden="true">
            <path
              d="M 18 90 A 72 72 0 0 1 162 90"
              fill="none"
              stroke="#ccb0c2"
              strokeWidth="16"
              strokeLinecap="butt"
              strokeOpacity="0.22"
            />
            <path
              d="M 18 90 A 72 72 0 0 1 65 23"
              fill="none"
              stroke="#f1adc6"
              strokeWidth="12"
            />
            <path
              d="M 65 23 A 72 72 0 0 1 124 27"
              fill="none"
              stroke="#cbb5eb"
              strokeWidth="12"
            />
            <path
              d="M 124 27 A 72 72 0 0 1 162 90"
              fill="none"
              stroke="#ecd394"
              strokeWidth="12"
            />
            <path
              d="M 12 90 A 78 78 0 0 1 168 90"
              fill="none"
              stroke="#b78da6"
              strokeWidth="1.2"
              strokeOpacity="0.65"
            />
            <path
              d="M 24 90 A 66 66 0 0 1 156 90"
              fill="none"
              stroke="#b78da6"
              strokeWidth="1"
              strokeOpacity="0.45"
            />

            {Array.from({ length: 11 }).map((_, idx) => {
              const deg = -170 + idx * 16;
              const rad = (deg * Math.PI) / 180;
              const r1 = 56;
              const r2 = idx % 5 === 0 ? 66 : 62;
              return (
                <line
                  key={idx}
                  x1={90 + r1 * Math.cos(rad)}
                  y1={90 + r1 * Math.sin(rad)}
                  x2={90 + r2 * Math.cos(rad)}
                  y2={90 + r2 * Math.sin(rad)}
                  stroke="#5d3b54"
                  strokeWidth={idx % 5 === 0 ? '1.8' : '1.1'}
                />
              );
            })}

            <path d="M 62 90 A 28 28 0 0 1 118 90 Z" fill="#52354f" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.2" />

            <g
              transform={`rotate(${needleAngle} 90 88)`}
              style={{ transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              <polygon points="86,88 90,22 94,88" fill="#d95284" stroke="#ffffff" strokeWidth="0.9" />
            </g>

            <path
              d="M 90 85 C 90 85 81 79.4 81 74.2 C 81 71 84.8 69.8 90 73.2 C 95.2 69.8 99 71 99 74.2 C 99 79.4 90 85 90 85 Z"
              fill="#f8abc7"
              stroke="#52354f"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="mt-1 flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#4a2b42]">
            <label htmlFor="energy-slider">{moodLabel}</label>
            <span className="font-mono-spec font-semibold text-[#bf3d72]">{value}%</span>
          </div>
          <input
            id="energy-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label="调节今日社交能量百分比"
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#e6d0dc] accent-[#d95284] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284]"
          />
          <div className="flex items-center justify-between gap-1 pt-0.5">
            {[
              { label: '独处', v: 20 },
              { label: '适中', v: 55 },
              { label: '满格', v: 90 },
            ].map((p) => (
              <button
                key={p.v}
                type="button"
                onClick={() => onChange(p.v)}
                className={`flex-1 cursor-pointer whitespace-nowrap rounded-lg px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                  Math.abs(value - p.v) <= 12
                    ? 'bg-gradient-to-r from-[#df6494] to-[#b185cf] text-white shadow-sm'
                    : 'bg-[#f4e7f0] text-[#5c3954] hover:bg-[#ecd8e6]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
