import React from 'react';
import { BookOpen, Heart, Plus, ReceiptText, Sparkles } from 'lucide-react';
import type { ResolvedWornPortrait } from '../data/museAssetManifest';
import { MOOD_META, WEATHER_META } from '../data/wardrobeData';
import type {
  AccessoryKind,
  GravityScoreBreakdown,
  OrbitAccessory,
  OutfitItem,
  WardrobeCriteria,
} from '../types/wardrobe';
import { OrbitAccessoryArt } from './OrbitIcons';

interface OrbitStageProps {
  outfit: OutfitItem | null;
  wornPortrait: ResolvedWornPortrait | null;
  breakdown: GravityScoreBreakdown | null;
  criteria: WardrobeCriteria;
  accessories: OrbitAccessory[];
  activeAccessories: AccessoryKind[];
  accessoryVariants: Record<AccessoryKind, number>;
  isFavorite: boolean;
  isPulling: boolean;
  orbitMotion: boolean;
  stageMode: 'muse' | 'outfit' | 'both';
  onChangeStageMode: (mode: 'muse' | 'outfit' | 'both') => void;
  onToggleAccessory: (id: AccessoryKind) => void;
  onCycleAccessoryVariant: (id: AccessoryKind) => void;
  onToggleFavorite: (id: string) => void;
  onOpenSpecimen: () => void;
  onOpenAddOutfit: () => void;
  onLogToday: () => void;
  onOpenReceipt: () => void;
  isLoggedToday: boolean;
}

/**
 * Center luminous Orchid-Berry Velvet Glass Orbit Bowl featuring elliptical tracks,
 * empty-state invitation to add Muse's first outfit, or active worn Muse portrait
 * surrounded by 8 outfit-matched orbiting accessories.
 */
export const OrbitStage: React.FC<OrbitStageProps> = ({
  outfit,
  wornPortrait,
  breakdown,
  criteria,
  accessories,
  activeAccessories,
  accessoryVariants,
  isFavorite,
  isPulling,
  orbitMotion,
  stageMode,
  onChangeStageMode,
  onToggleAccessory,
  onCycleAccessoryVariant,
  onToggleFavorite,
  onOpenSpecimen,
  onOpenAddOutfit,
  onLogToday,
  onOpenReceipt,
  isLoggedToday,
}) => {
  const activeSet = new Set(activeAccessories);
  const showSideFlatLay =
    !!outfit &&
    (!wornPortrait?.hasDedicatedImage || (stageMode === 'both' && outfit.id !== 'outfit-05'));
  const portraitAlt =
    outfit && wornPortrait?.hasDedicatedImage
      ? `Muse 穿着${outfit.name}的上身效果图`
      : 'Muse 主角手绘插画';

  return (
    <div
      className={`relative mx-auto flex aspect-[1.18/1] w-full max-w-[660px] flex-col items-center justify-center ${
        orbitMotion ? '' : 'orbit-paused'
      }`}
    >
      {/* Clipped Orchid-Berry Glass Bowl Surface + Elliptical Orbit Tracks */}
      <div className="orbit-bowl pointer-events-none absolute inset-0 overflow-hidden rounded-[50%]">
        <svg
          viewBox="0 0 660 560"
          className={`h-full w-full ${isPulling ? 'anim-spin-burst' : ''}`}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cometPearl" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor="#f8e0c2" stopOpacity="0" />
              <stop offset="48%" stopColor="#f7e2be" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#f8b6d0" stopOpacity="0.12" />
            </linearGradient>
            <radialGradient id="haloGlow" cx="50%" cy="48%" r="50%">
              <stop offset="0%" stopColor="#ffe4f2" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#d8b8f0" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#f8c8d8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft luminous backlight behind center figure */}
          <ellipse cx="330" cy="272" rx="210" ry="215" fill="url(#haloGlow)" />

          {/* Concentric tilted orbital rings */}
          <ellipse
            cx="330"
            cy="265"
            rx="268"
            ry="112"
            transform="rotate(-14 330 265)"
            fill="none"
            stroke="#f7bfd6"
            strokeOpacity="0.5"
            strokeWidth="1.5"
          />
          <ellipse
            cx="330"
            cy="285"
            rx="244"
            ry="102"
            transform="rotate(9 330 285)"
            fill="none"
            stroke="#e4d2fa"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
          <ellipse
            cx="330"
            cy="296"
            rx="288"
            ry="128"
            transform="rotate(-4 330 296)"
            fill="none"
            stroke="#f3d6ae"
            strokeOpacity="0.34"
            strokeWidth="1.1"
            strokeDasharray="5 8"
          />

          {/* Subtle champagne comet arc */}
          <path
            d="M 105 268 C 195 258 310 250 470 228"
            stroke="url(#cometPearl)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Tiny floating pearl dust specks */}
          {[
            [165, 198, 2.2],
            [490, 185, 2.4],
            [202, 412, 2],
            [442, 432, 2.5],
            [556, 305, 1.8],
            [116, 355, 2.1],
            [380, 118, 1.9],
            [248, 144, 1.7],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#fff3fa" fillOpacity="0.72" />
          ))}
        </svg>
      </div>

      {/* Top Subtle Orbit Readout (Unboxed, Zero Pills) */}
      <div className="pointer-events-none absolute top-4 z-20 flex flex-wrap items-center justify-center gap-x-2 text-[11px] font-medium tracking-wide text-[#fff2f8]/92">
        <span>{WEATHER_META[criteria.weather].short}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span>{MOOD_META[criteria.mood].short}</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="font-mono-spec">能量 {criteria.energy}%</span>
        <span aria-hidden="true" className="opacity-45">·</span>
        <span className="font-mono-spec text-[#f6de9c]">
          {breakdown ? `契合 ${breakdown.total}分` : '等待新装'}
        </span>
      </div>

      {/* Center Stage Composition */}
      {!outfit || !wornPortrait ? (
        <div className="anim-plate-enter relative z-10 flex h-[74%] w-[68%] flex-col items-center justify-center gap-2">
          <img
            src="/assets/muse-hero.png"
            alt="Muse 主角手绘插画"
            referrerPolicy="no-referrer"
            className="h-[78%] w-auto object-contain opacity-95 drop-shadow-[0_14px_26px_rgba(24,10,28,0.48)]"
          />
          <button
            type="button"
            onClick={onOpenAddOutfit}
            className="enamel-plaque group flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold text-[#382135] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:scale-[1.03]"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-[#ea689a] to-[#a981cf] text-white">
              <Plus className="h-3.5 w-3.5" />
            </span>
            <span>添加第一套衣服</span>
          </button>
        </div>
      ) : (
        <div
          key={`${outfit.id}-${stageMode}-${wornPortrait.source}`}
          className="anim-plate-enter relative z-10 flex h-[74%] w-[64%] items-center justify-center"
        >
          {stageMode === 'muse' ? (
            <div className="relative flex h-full w-full items-center justify-center">
              <img
                src={wornPortrait.src}
                alt={portraitAlt}
                referrerPolicy="no-referrer"
                className="h-full w-auto object-contain drop-shadow-[0_14px_24px_rgba(24,10,28,0.48)]"
              />
              {!wornPortrait.hasDedicatedImage && (
                <button
                  type="button"
                  onClick={onOpenSpecimen}
                  title="点击查看详情或上传这套衣服的上身效果图"
                  className="enamel-plaque absolute -right-4 bottom-8 flex w-[112px] cursor-pointer flex-col items-center rounded-xl p-1.5 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8ca85]"
                >
                  <img
                    src={outfit.image}
                    alt={outfit.name}
                    referrerPolicy="no-referrer"
                    className="h-24 w-auto object-contain"
                  />
                  <span className="font-mono-spec mt-0.5 text-[10px] font-semibold text-[#6e3a58]">
                    #{String(outfit.number).padStart(2, '0')} 待上身图
                  </span>
                </button>
              )}
            </div>
          ) : stageMode === 'outfit' ? (
            <button
              type="button"
              onClick={onOpenSpecimen}
              aria-label={`查看 ${outfit.name} 详情`}
              className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center focus-visible:outline-none"
            >
              <div className="relative flex h-[92%] w-[78%] items-center justify-center rounded-[44%] border border-[#ffe4f2]/55 bg-white/12 p-4 backdrop-blur-[2px] transition-transform duration-200 group-hover:scale-[1.03]">
                <img
                  src={outfit.image}
                  alt={outfit.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-auto object-contain drop-shadow-[0_16px_26px_rgba(24,10,28,0.48)]"
                />
              </div>
            </button>
          ) : (
            /* Default "对照" Mode: Worn Muse Portrait + Side Reference Plate */
            <div className="relative flex h-full w-full items-center justify-center gap-3">
              <img
                src={wornPortrait.src}
                alt={portraitAlt}
                referrerPolicy="no-referrer"
                className={`h-full w-auto object-contain drop-shadow-[0_14px_24px_rgba(24,10,28,0.48)] transition-transform duration-300 ${
                  !showSideFlatLay ? '' : 'scale-[0.94]'
                }`}
              />
              {showSideFlatLay && (
                <button
                  type="button"
                  onClick={onOpenSpecimen}
                  title={
                    wornPortrait.hasDedicatedImage
                      ? `点击查看 ${outfit.name} 细节`
                      : `点击查看细节或上传 ${wornPortrait.expectedFilename}`
                  }
                  className="enamel-plaque flex w-[132px] shrink-0 rotate-2 cursor-pointer flex-col items-center rounded-2xl p-2 transition-all duration-200 hover:rotate-0 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e8ca85]"
                >
                  <div className="font-mono-spec flex w-full items-center justify-between text-[10px] text-[#7c4866]">
                    <span>{outfit.code}</span>
                    <span>{breakdown?.total ?? '--'}分</span>
                  </div>
                  <img
                    src={outfit.image}
                    alt={outfit.name}
                    referrerPolicy="no-referrer"
                    className="my-1 h-[150px] w-auto object-contain drop-shadow-sm"
                  />
                  <span className="max-w-full truncate text-[11px] font-semibold text-[#361e33]">
                    {outfit.name}
                  </span>
                  {!wornPortrait.hasDedicatedImage && (
                    <span className="mt-0.5 text-[9px] text-[#9b557a]">
                      点此可替换上身图
                    </span>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 8 Clickable Orbiting Accessory Nodes (whisper-soft placeholder slots when empty) */}
      {accessories.map((acc) => {
        const equipped = !!outfit && activeSet.has(acc.id);
        const variantIdx = accessoryVariants[acc.id] ?? 0;
        const variant = acc.variants[variantIdx] ?? acc.variants[0];
        return (
          <div
            key={`${outfit?.id ?? 'empty'}-${acc.id}`}
            style={{
              left: acc.orbitPosition.left,
              top: acc.orbitPosition.top,
            }}
            className={`absolute z-20 -translate-x-1/2 -translate-y-1/2 ${acc.bobClass}`}
          >
            <button
              type="button"
              onClick={() => (outfit ? onToggleAccessory(acc.id) : onOpenAddOutfit())}
              onContextMenu={(e) => {
                e.preventDefault();
                if (outfit) onCycleAccessoryVariant(acc.id);
              }}
              aria-pressed={equipped}
              aria-label={
                outfit
                  ? `${equipped ? '卸下' : '搭配'}${acc.name}（右键切换颜色：${variant.label}）`
                  : `${acc.name}，点击添加新衣服`
              }
              title={
                outfit
                  ? `${acc.name} · ${variant.label}\n${acc.note}\n点击${equipped ? '卸下' : '加入搭配'} / 右键换色`
                  : `${acc.name}\n${acc.note}`
              }
              className={`group relative flex h-[60px] w-[60px] cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f2d68d] sm:h-[70px] sm:w-[70px] ${
                !outfit
                  ? 'border border-dashed border-[#f7dce9]/38 bg-white/6 opacity-60 hover:opacity-95 hover:scale-105'
                  : equipped
                    ? 'bg-white/18 ring-2 ring-[#f3d997]/90 shadow-[0_0_22px_rgba(243,217,151,0.34)] hover:scale-110'
                    : 'opacity-85 hover:opacity-100 hover:scale-108'
              }`}
            >
              {acc.image ? (
                <img
                  src={acc.image}
                  alt={acc.name}
                  referrerPolicy="no-referrer"
                  className="h-12 w-12 object-contain drop-shadow-[0_7px_12px_rgba(20,6,22,0.45)] sm:h-14 sm:w-14"
                />
              ) : (
                <OrbitAccessoryArt
                  kind={acc.id}
                  tintHex={variant.hex}
                  className={`h-12 w-12 drop-shadow-[0_7px_12px_rgba(20,6,22,0.4)] sm:h-14 sm:w-14 ${
                    outfit ? '' : 'opacity-65'
                  }`}
                />
              )}
              {equipped && (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 right-1 h-2.5 w-2.5 rounded-full border border-[#42233d] bg-[#f3d997]"
                />
              )}
              <span className="pointer-events-none absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium tracking-wide text-[#fff1f8]/92 drop-shadow-[0_1px_3px_rgba(24,8,28,0.8)]">
                {acc.shortName}
              </span>
            </button>
          </div>
        );
      })}

      {/* Bottom Compact Caption & Action Strip */}
      <div className="enamel-plaque absolute -bottom-3 z-30 flex flex-wrap items-center justify-center gap-2 rounded-2xl px-3.5 py-1.5 shadow-lg">
        {!outfit ? (
          <div className="flex items-center gap-2.5 text-xs">
            <span className="font-plaque font-semibold text-[#3a2036]">
              衣柜暂时空空如也
            </span>
            <span aria-hidden="true" className="text-[#c89fb4]">·</span>
            <button
              type="button"
              onClick={onOpenAddOutfit}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-gradient-to-r from-[#e26193] to-[#a981cf] px-2.5 py-1 text-[11px] font-semibold text-white transition-transform hover:scale-[1.03]"
            >
              <Plus className="h-3 w-3" />
              <span>添加新衣服</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5 pr-1 text-center">
              <span className="font-plaque whitespace-nowrap text-xs font-bold text-[#341c30] sm:text-[13px]">
                {outfit.name}
              </span>
              <span className="font-mono-spec text-[10px] font-medium text-[#8a5573]">
                {outfit.code}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <div className="flex items-center rounded-lg border border-[#d4a8be]/50 bg-[#f7ebf1] p-0.5">
                {(
                  [
                    ['both', '对照'],
                    ['muse', '人物'],
                    ['outfit', '裙装'],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeStageMode(mode)}
                    aria-pressed={stageMode === mode}
                    className={`cursor-pointer whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                      stageMode === mode
                        ? 'bg-[#6b4263] text-white'
                        : 'text-[#5b3652] hover:bg-white/70'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onToggleFavorite(outfit.id)}
                aria-label={isFavorite ? '取消收藏这套穿搭' : '收藏这套穿搭'}
                aria-pressed={isFavorite}
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                  isFavorite
                    ? 'border-[#d95284] bg-[#d95284] text-white'
                    : 'border-[#dfbfd0] bg-white/85 text-[#5b3652] hover:bg-[#fceaf2]'
                }`}
              >
                <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
              </button>

              <button
                type="button"
                onClick={onOpenSpecimen}
                aria-label="查看服装细节"
                title="查看服装细节"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#dfbfd0] bg-white/85 text-[#5b3652] transition-colors hover:bg-[#fceaf2]"
              >
                <Sparkles className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={onLogToday}
                aria-label={isLoggedToday ? '今日已记入手账，点击更新' : '将今日穿搭记入手账'}
                title={isLoggedToday ? '更新今日穿搭手账' : '记入今日手账'}
                className={`flex h-7 cursor-pointer items-center gap-1 whitespace-nowrap rounded-lg border px-2 text-[11px] font-semibold transition-colors ${
                  isLoggedToday
                    ? 'border-[#c8a85e] bg-[#f4df9e] text-[#3d2914]'
                    : 'border-[#dfbfd0] bg-white/85 text-[#5b3652] hover:bg-[#fceaf2]'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>{isLoggedToday ? '已打卡' : '记今天'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenReceipt}
                aria-label="打印穿搭小票"
                title="生成穿搭小票"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[#dfbfd0] bg-white/85 text-[#5b3652] transition-colors hover:bg-[#fceaf2]"
              >
                <ReceiptText className="h-3.5 w-3.5" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
