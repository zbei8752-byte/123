import React, { useEffect, useRef, useState } from 'react';
import {
  LEVER_AUTO_TRIGGER_THRESHOLD,
  LEVER_MAX_TRAVEL_PX,
  LEVER_NOTCH_COUNT,
  LEVER_TRIGGER_THRESHOLD,
  computeLeverProgress,
  getLeverLitNotchCount,
} from '../utils/leverMath';

interface GravityLeverProps {
  onPull: () => void;
  onDragTick?: () => void;
  isPulling: boolean;
  matchScore: number | null;
}

const NOTCH_YS = [28, 44, 60, 76, 92];

/**
 * Tactile pointer-draggable mechanical Pull Lever console ("拉杆选一套").
 * Users can genuinely press & drag the lacquer knob downward past the glowing latch
 * (with rubber-band overtravel, progressive brass notches, and spring return),
 * or simply click / press Enter/Space as an effortless shortcut.
 */
export const GravityLever: React.FC<GravityLeverProps> = ({
  onPull,
  onDragTick,
  isPulling,
  matchScore,
}) => {
  const [progress, setProgress] = useState(0); // 0 = top rest, 1 = bottom latch
  const [isDragging, setIsDragging] = useState(false);
  const [springDown, setSpringDown] = useState(false);
  const [latchFlash, setLatchFlash] = useState(false);

  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startY: number;
    moved: boolean;
    armed: boolean;
    autoTriggered: boolean;
    lastNotch: number;
  }>({
    active: false,
    pointerId: null,
    startY: 0,
    moved: false,
    armed: false,
    autoTriggered: false,
    lastNotch: 0,
  });

  const resetTimerRef = useRef<number | null>(null);
  const latchTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
      if (latchTimerRef.current) window.clearTimeout(latchTimerRef.current);
    };
  }, []);

  // When pulling finishes via click/auto-trigger, spring smoothly back to rest
  useEffect(() => {
    if (!isPulling && !dragRef.current.active && !springDown) {
      setProgress(0);
    }
  }, [isPulling, springDown]);

  const firePull = () => {
    if (isPulling) return;
    setLatchFlash(true);
    setSpringDown(true);
    setProgress(1);
    if (latchTimerRef.current) window.clearTimeout(latchTimerRef.current);
    latchTimerRef.current = window.setTimeout(() => setLatchFlash(false), 380);
    onPull();
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      setSpringDown(false);
      setProgress(0);
    }, 520);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isPulling || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startY: e.clientY,
      moved: false,
      armed: false,
      autoTriggered: false,
      lastNotch: 0,
    };
    setIsDragging(true);
    setSpringDown(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    const deltaY = e.clientY - drag.startY;
    if (Math.abs(deltaY) > 5) drag.moved = true;

    const nextProgress = computeLeverProgress(deltaY, LEVER_MAX_TRAVEL_PX);
    setProgress(nextProgress);

    const lit = getLeverLitNotchCount(nextProgress, LEVER_NOTCH_COUNT);
    if (lit > drag.lastNotch) {
      drag.lastNotch = lit;
      onDragTick?.();
    } else if (lit < drag.lastNotch) {
      drag.lastNotch = lit;
    }

    const armedNow = nextProgress >= LEVER_TRIGGER_THRESHOLD;
    if (armedNow && !drag.armed) {
      drag.armed = true;
      setLatchFlash(true);
      if (latchTimerRef.current) window.clearTimeout(latchTimerRef.current);
      latchTimerRef.current = window.setTimeout(() => setLatchFlash(false), 260);
    } else if (!armedNow) {
      drag.armed = false;
    }

    // Auto-snap when dragged all the way to the bottom stop
    if (nextProgress >= LEVER_AUTO_TRIGGER_THRESHOLD && !drag.autoTriggered) {
      drag.autoTriggered = true;
      drag.active = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      firePull();
    }
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const shouldFire = !drag.autoTriggered && (drag.armed || !drag.moved);
    drag.active = false;
    drag.pointerId = null;
    setIsDragging(false);

    if (shouldFire) {
      firePull();
    } else {
      // Release before latch: spring back smoothly with bounce
      setProgress(0);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (isPulling) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
      e.preventDefault();
      firePull();
    }
  };

  const displayProgress = Math.max(0, Math.min(1.08, isPulling || springDown ? 1 : progress));
  const clampedPct = Math.round(Math.min(1, displayProgress) * 100);
  const litNotches = getLeverLitNotchCount(displayProgress, LEVER_NOTCH_COUNT);
  const isArmed = displayProgress >= LEVER_TRIGGER_THRESHOLD;

  // Physical vertical travel & slight mechanical perspective scale
  const knobY = -10 + displayProgress * 82;
  const knobScale = 1 + Math.min(1, displayProgress) * 0.08;

  let statusText = '按住下拉';
  if (isPulling) statusText = '引力计算中…';
  else if (isDragging && isArmed) statusText = '松手锁定！';
  else if (isDragging && clampedPct > 5) statusText = `下拉 ${clampedPct}%`;

  return (
    <section
      aria-label="引力拉杆控制台"
      className="relative flex flex-col items-center select-none"
    >
      {/* Frosted Plaque Header */}
      <div className="enamel-plaque relative z-10 -mb-3 flex items-center gap-2 rounded-full px-4 py-1.5">
        <span className="rivet-dot" aria-hidden="true" />
        <span className="font-plaque whitespace-nowrap text-[14px] font-semibold tracking-wider text-[#3a2035]">
          拉杆选一套
        </span>
        <span className="rivet-dot" aria-hidden="true" />
      </div>

      {/* Porcelain-Pearl Glass Draggable Lever Box */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="向下拖动引力拉杆为今天挑选穿搭"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clampedPct}
        aria-valuetext={statusText}
        aria-disabled={isPulling}
        data-lever-armed={isArmed ? 'true' : 'false'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointerDrag}
        onPointerCancel={finishPointerDrag}
        onKeyDown={handleKeyDown}
        className={`enamel-plaque group relative flex h-[204px] w-[156px] touch-none flex-col items-center justify-center rounded-[26px] px-4 pt-6 pb-4 transition-shadow duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284] ${
          isPulling
            ? 'cursor-wait'
            : isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab hover:shadow-[0_14px_30px_rgba(166,94,132,0.22)]'
        }`}
        style={{
          boxShadow: isArmed || latchFlash
            ? 'inset 0 2px 0 rgba(255,255,255,0.95), 0 0 26px rgba(232,164,196,0.55), 0 12px 24px rgba(132,76,112,0.22)'
            : undefined,
        }}
      >
        {/* Corner Pearl Pins */}
        <span className="rivet-dot pointer-events-none absolute top-3 left-3" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute top-3 right-3" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute bottom-3 left-3" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute bottom-3 right-3" aria-hidden="true" />

        {/* Left Curved Directional Arrow & Progressive Illuminated Notches */}
        <svg
          viewBox="0 0 42 120"
          className="pointer-events-none absolute left-3.5 top-10 h-[122px] w-[36px]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 28 16 C 12 42 12 78 24 104"
            stroke={isArmed ? '#d95284' : '#b285a0'}
            strokeWidth="2"
            strokeLinecap="round"
            className="transition-colors duration-150"
          />
          <path
            d="M 18 98 L 24 105 L 29 96"
            stroke={isArmed ? '#d95284' : '#b285a0'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-150"
          />
          {NOTCH_YS.map((y, idx) => {
            const lit = idx < litNotches;
            const isLatchNotch = idx === NOTCH_YS.length - 1;
            return (
              <line
                key={y}
                x1={lit ? 1 : 2}
                y1={y}
                x2={lit ? 13 : 10}
                y2={y}
                stroke={lit ? (isLatchNotch ? '#dfbd6a' : '#d95284') : '#bfa0b5'}
                strokeWidth={lit ? '2.6' : '1.5'}
                strokeOpacity={lit ? 1 : 0.65}
                strokeLinecap="round"
              />
            );
          })}
        </svg>

        {/* Recessed Orchid-Velvet Track Slot with Live Progress Glow */}
        <div
          className="relative ml-4 flex h-[124px] w-11 items-start justify-center rounded-full border border-[#d6b2c6] bg-gradient-to-b from-[#442c47] via-[#593a5a] to-[#36203a] p-1"
          style={{
            boxShadow: 'inset 0 6px 14px rgba(18,6,22,0.58)',
          }}
        >
          <div
            className="pointer-events-none absolute top-1 left-1 right-1 rounded-full"
            style={{
              height: `${Math.max(10, Math.min(100, displayProgress * 92 + 8))}%`,
              background: isArmed
                ? 'linear-gradient(180deg, rgba(242,212,138,0.58) 0%, rgba(232,110,158,0.72) 100%)'
                : 'linear-gradient(180deg, rgba(234,196,216,0.22) 0%, rgba(226,112,158,0.48) 100%)',
              opacity: displayProgress > 0.04 ? 1 : 0.28,
              transition: isDragging ? 'none' : 'height 380ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 200ms',
            }}
            aria-hidden="true"
          />

          <span
            className="pointer-events-none absolute bottom-2.5 left-1/2 h-2 w-5 -translate-x-1/2 rounded-full transition-all duration-200"
            style={{
              backgroundColor: isArmed ? '#f3da8f' : '#856488',
              boxShadow: isArmed ? '0 0 12px rgba(243,218,143,0.95)' : 'none',
            }}
            aria-hidden="true"
          />

          {/* Pearl-Chrome Lever Arm Anchored Inside the Slot Track */}
          <span
            className="pointer-events-none absolute left-1/2 w-3 rounded-full border border-white/50"
            style={{
              height: `${Math.max(12, Math.abs(knobY - 4) + 12)}px`,
              transform: 'translateX(-50%)',
              top: knobY < 20 ? `${Math.max(18, knobY + 26)}px` : '22px',
              background:
                'linear-gradient(90deg, #cbb8c6 0%, #fffafd 46%, #a892a4 100%)',
              transition: isDragging
                ? 'none'
                : 'height 420ms cubic-bezier(0.34, 1.56, 0.64, 1), top 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
            aria-hidden="true"
          />

          {/* Glossy Rose-Quartz Lacquer Knob */}
          <div
            className="pointer-events-none relative z-10 flex flex-col items-center"
            style={{
              transform: `translateY(${knobY}px) scale(${knobScale})`,
              transition: isDragging
                ? 'none'
                : 'transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <span
              className={`ruby-knob relative z-10 h-14 w-14 rounded-full border-2 border-white/80 transition-all duration-150 ${
                !isDragging && !isPulling ? 'group-hover:brightness-110' : ''
              }`}
              style={{
                boxShadow: isArmed
                  ? 'inset 0 -4px 8px rgba(86,14,42,0.45), inset 0 3px 6px rgba(255,244,248,0.88), 0 0 20px rgba(242,208,134,0.72), 0 8px 18px rgba(132,48,82,0.4)'
                  : undefined,
              }}
              aria-hidden="true"
            >
              <span className="absolute left-3 top-2.5 h-3.5 w-3.5 rounded-full bg-white/75 blur-[1px]" />
              <span className="absolute right-2.5 bottom-3 h-2 w-2 rounded-full bg-[#ffe6d6]/50 blur-[0.5px]" />
            </span>
          </div>
        </div>

        {/* Status Text Inside Bottom of Lever Box */}
        <div className="pointer-events-none mt-2.5 flex items-center gap-1 text-[11px] font-semibold tracking-wide text-[#5a3552]">
          <span className={isArmed ? 'text-[#c93e74]' : ''}>{statusText}</span>
          {matchScore !== null && (
            <>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="font-mono-spec text-[#b83f70]">{matchScore}分</span>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
