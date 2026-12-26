import React, { useRef } from 'react';
import { BookOpen, Heart, ReceiptText, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { ResolvedWornPortrait } from '../data/museAssetManifest';
import { MOOD_META, WEATHER_META } from '../data/wardrobeData';
import type { GravityScoreBreakdown, OutfitItem } from '../types/wardrobe';

interface SpecimenModalProps {
  outfit: OutfitItem | null;
  wornPortrait: ResolvedWornPortrait | null;
  breakdown: GravityScoreBreakdown | null;
  isFavorite: boolean;
  isLoggedToday: boolean;
  wearCount: number;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onLogToday: (id: string) => void;
  onOpenReceipt: (id: string) => void;
  onUploadWornImage: (outfitId: string, file: File) => void;
  onResetWornImage: (outfitId: string) => void;
  onDeleteCustom?: (id: string) => void;
}

export const SpecimenModal: React.FC<SpecimenModalProps> = ({
  outfit,
  wornPortrait,
  breakdown,
  isFavorite,
  isLoggedToday,
  wearCount,
  onClose,
  onToggleFavorite,
  onLogToday,
  onOpenReceipt,
  onUploadWornImage,
  onResetWornImage,
  onDeleteCustom,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  if (!outfit) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${outfit.name} 服装档案详情`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c0d13]/72 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="enamel-plaque anim-plate-enter muse-scroll relative flex max-h-[90vh] w-full max-w-[780px] flex-col overflow-y-auto rounded-[26px] p-5 sm:flex-row sm:gap-6 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="关闭服装详情"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#5e313d]/35 bg-[#fbf0eb] text-[#49222d] hover:bg-[#e8c6d0]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Portrait Plate */}
        <div className="flex shrink-0 flex-col items-center sm:w-[270px]">
          <div className="relative flex h-[310px] w-full items-center justify-center rounded-2xl border border-[#5e313d]/30 bg-gradient-to-b from-[#8b4d62] to-[#582b3b] p-4 shadow-inner">
            <span className="font-mono-spec absolute left-3 top-3 text-[11px] font-medium text-[#fae4ec]/85">
              {outfit.code} · #{String(outfit.number).padStart(2, '0')}
            </span>
            <img
              src={outfit.image}
              alt={outfit.name}
              referrerPolicy="no-referrer"
              className="h-full w-auto object-contain drop-shadow-[0_12px_18px_rgba(20,6,12,0.5)]"
            />
          </div>

          {/* Worn Portrait Slot Manager for Muse */}
          {wornPortrait && (
            <div className="mt-3 w-full rounded-xl border border-[#5e313d]/25 bg-[#fff8f5] p-2.5 text-xs text-[#43202a]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#2f161f]">中央人物上身图</span>
                <span className="text-[10px] text-[#7c4656]">
                  {wornPortrait.source === 'uploaded'
                    ? '已本地替换'
                    : wornPortrait.source === 'manifest'
                      ? '已内置挂载'
                      : '待Muse补充'}
                </span>
              </div>
              <p className="font-mono-spec mt-1 truncate text-[10px] text-[#6d3d4b]">
                {wornPortrait.expectedFilename}
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) onUploadWornImage(outfit.id, file);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#4f2432] px-2.5 py-1.5 text-[11px] font-medium text-[#fbf0eb] hover:bg-[#3a1824]"
                >
                  <Upload className="h-3 w-3" />
                  <span>{wornPortrait.source === 'uploaded' ? '更换预览图' : '上传上身效果图'}</span>
                </button>
                {wornPortrait.source === 'uploaded' && (
                  <button
                    type="button"
                    onClick={() => onResetWornImage(outfit.id)}
                    aria-label="恢复默认人物立绘"
                    title="恢复默认"
                    className="flex cursor-pointer items-center justify-center rounded-lg border border-[#5e313d]/30 px-2 py-1.5 text-[11px] text-[#5c2c3a] hover:bg-[#5e313d]/10"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Color Palette Swatches */}
          <div className="mt-3 flex w-full items-center justify-between px-1 text-xs text-[#542a37]">
            <div className="flex items-center gap-1.5">
              <span>主色调</span>
              <div className="flex items-center gap-1">
                {outfit.colors.map((hex) => (
                  <span
                    key={hex}
                    title={hex}
                    style={{ backgroundColor: hex }}
                    className="h-4 w-4 rounded-full border border-[#3c1d26]/50"
                  />
                ))}
              </div>
            </div>
            <span className="font-mono-spec text-[11px]">已穿 {wearCount} 次</span>
          </div>

          {/* Warmth & Sweetness Bars */}
          <div className="mt-3 flex w-full flex-col gap-2 border-t border-[#5e313d]/20 pt-3 text-xs text-[#43202a]">
            <div className="flex items-center justify-between gap-2">
              <span>保暖指数</span>
              <div className="flex gap-1" aria-label={`保暖度 ${outfit.warmth} / 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`h-2 w-5 rounded-full ${n <= outfit.warmth ? 'bg-[#a34c64]' : 'bg-[#5e313d]/15'}`}
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>甜度指数</span>
              <div className="flex gap-1" aria-label={`甜度 ${outfit.sweetness} / 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span
                    key={n}
                    className={`h-2 w-5 rounded-full ${n <= outfit.sweetness ? 'bg-[#d83a76]' : 'bg-[#5e313d]/15'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Editorial Spec Column */}
        <div className="mt-4 flex flex-1 flex-col sm:mt-0 sm:pr-8">
          <div className="flex flex-wrap items-center gap-x-2 text-[11px] font-medium text-[#753e4e]">
            <span>{outfit.category}</span>
            <span aria-hidden="true">·</span>
            <span>{outfit.weathers.map((w) => WEATHER_META[w].short).join(' / ')}</span>
            <span aria-hidden="true">·</span>
            <span>{outfit.moods.map((m) => MOOD_META[m].short).join(' / ')}</span>
          </div>

          <h2 className="font-plaque mt-1 text-2xl font-bold text-[#2f161f]">
            {outfit.name}
          </h2>
          <p className="mt-0.5 text-sm text-[#613441]">{outfit.subtitle}</p>

          {/* Gravity Breakdown */}
          {breakdown && (
            <div className="mt-4 border-y border-[#5e313d]/20 py-3">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#47212c]">当前引力契合度</span>
                <span className="font-mono-spec text-lg font-bold text-[#b8285e]">
                  {breakdown.total} / 100
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#5c303d]">
                {breakdown.reasons.map((reason) => (
                  <span key={reason}>· {reason}</span>
                ))}
              </div>
            </div>
          )}

          {/* Layering Pieces List */}
          <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
            {outfit.pieces.outer && (
              <div>
                <dt className="text-[#7c4656]">外搭</dt>
                <dd className="font-medium text-[#2f161f]">{outfit.pieces.outer}</dd>
              </div>
            )}
            <div>
              <dt className="text-[#7c4656]">上装</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.top}</dd>
            </div>
            <div>
              <dt className="text-[#7c4656]">主裙装 / 下装</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.bottomOrDress}</dd>
            </div>
            <div>
              <dt className="text-[#7c4656]">鞋履</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.shoes}</dd>
            </div>
            <div>
              <dt className="text-[#7c4656]">包袋</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.bag}</dd>
            </div>
            <div>
              <dt className="text-[#7c4656]">发饰 / 帽饰</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.headwear}</dd>
            </div>
            <div>
              <dt className="text-[#7c4656]">袜饰</dt>
              <dd className="font-medium text-[#2f161f]">{outfit.pieces.socks}</dd>
            </div>
          </dl>

          {/* Notes & Fragrance */}
          <div className="mt-4 space-y-1.5 border-t border-[#5e313d]/20 pt-3 text-xs leading-relaxed text-[#43212b]">
            <p>
              <strong className="text-[#2f161f]">面料笔记：</strong>
              {outfit.fabricNote}
            </p>
            <p>
              <strong className="text-[#2f161f]">推荐香氛：</strong>
              {outfit.perfumePairing}
            </p>
            <p>
              <strong className="text-[#2f161f]">今日低语：</strong>
              {outfit.luckyWhisper}
            </p>
          </div>

          {/* Primary Actions */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onLogToday(outfit.id)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#4f2432] px-4 py-2 text-xs font-semibold text-[#fbf0eb] transition-colors hover:bg-[#3a1824] whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isLoggedToday ? '更新今日穿搭' : '今天就穿这套'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavorite(outfit.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isFavorite
                  ? 'border-[#d83a76] bg-[#d83a76] text-white'
                  : 'border-[#5e313d]/40 bg-transparent text-[#3d1d26] hover:bg-[#5e313d]/10'
              }`}
            >
              <Heart className="h-3.5 w-3.5" fill={isFavorite ? 'currentColor' : 'none'} />
              <span>{isFavorite ? '已收藏' : '收藏'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenReceipt(outfit.id)}
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#5e313d]/40 px-3.5 py-2 text-xs font-semibold text-[#3d1d26] hover:bg-[#5e313d]/10 whitespace-nowrap"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              <span>生成小票</span>
            </button>

            {outfit.isCustom && onDeleteCustom && (
              <button
                type="button"
                onClick={() => {
                  onDeleteCustom(outfit.id);
                  onClose();
                }}
                className="ml-auto flex cursor-pointer items-center gap-1 rounded-xl px-3 py-2 text-xs font-medium text-[#9f2341] hover:bg-[#9f2341]/10 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>删除自建</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
