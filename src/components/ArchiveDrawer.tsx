import React, { useMemo, useState } from 'react';
import { Heart, Plus, Search, Trash2, X } from 'lucide-react';
import { MOOD_META, MOOD_ORDER, WEATHER_META, WEATHER_ORDER } from '../data/wardrobeData';
import type {
  OutfitItem,
  WardrobeCriteria,
  WardrobeFilters,
} from '../types/wardrobe';
import { filterWardrobe, scoreOutfit } from '../utils/gravityEngine';

interface ArchiveDrawerProps {
  open: boolean;
  outfits: OutfitItem[];
  selectedId: string;
  favorites: string[];
  criteria: WardrobeCriteria;
  onClose: () => void;
  onSelectOutfit: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onOpenAddOutfit: () => void;
  onDeleteOutfit: (id: string) => void;
}

export const ArchiveDrawer: React.FC<ArchiveDrawerProps> = ({
  open,
  outfits,
  selectedId,
  favorites,
  criteria,
  onClose,
  onSelectOutfit,
  onToggleFavorite,
  onOpenAddOutfit,
  onDeleteOutfit,
}) => {
  const [filters, setFilters] = useState<WardrobeFilters>({
    weather: 'all',
    mood: 'all',
    onlyFavorites: false,
    query: '',
  });

  const favSet = useMemo(() => new Set(favorites), [favorites]);
  const filtered = useMemo(
    () => filterWardrobe(outfits, filters, favorites),
    [outfits, filters, favorites],
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="衣橱总览与筛选"
      className="fixed inset-0 z-50 flex justify-end bg-[#231528]/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="muse-scroll flex h-full w-full max-w-[660px] flex-col border-l border-[#e3c4d6] bg-[#fdf7fa] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#ebd3e0] px-6 py-4">
          <div>
            <h2 className="font-plaque text-xl font-bold text-[#341c30]">衣橱总览</h2>
            <p className="text-xs text-[#7d5872]">
              共 {outfits.length} 套穿搭 · 已收藏 {favorites.length} 套
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAddOutfit();
              }}
              className="flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#e26193] to-[#a981cf] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>添加新衣服</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭衣橱总览"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#6a415e] hover:bg-[#f6e4ee]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="space-y-3 border-b border-[#ebd3e0] bg-white/60 px-6 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9c728d]" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
              placeholder="搜索服装名称、标签或色系…"
              className="w-full rounded-xl border border-[#e3c4d6] bg-white px-9 py-2 text-xs text-[#341c30] outline-none focus:border-[#d95284]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, weather: 'all' }))}
              className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium ${
                filters.weather === 'all' ? 'bg-[#6b4263] text-white' : 'bg-[#f4e7f0] text-[#5c3954]'
              }`}
            >
              全部天气
            </button>
            {WEATHER_ORDER.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, weather: w }))}
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium ${
                  filters.weather === w ? 'bg-[#d95284] text-white' : 'bg-[#f4e7f0] text-[#5c3954]'
                }`}
              >
                {WEATHER_META[w].short}
              </button>
            ))}
            <span className="mx-1 text-[#d7b8c9]">|</span>
            {MOOD_ORDER.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() =>
                  setFilters((f) => ({ ...f, mood: f.mood === m ? 'all' : m }))
                }
                className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-medium ${
                  filters.mood === m ? 'bg-[#9b7bc9] text-white' : 'bg-[#f2ecf9] text-[#543d6b]'
                }`}
              >
                {MOOD_META[m].short}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setFilters((f) => ({ ...f, onlyFavorites: !f.onlyFavorites }))}
              className={`ml-auto flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                filters.onlyFavorites ? 'bg-[#d95284] text-white' : 'bg-[#fceaf2] text-[#9b3d66]'
              }`}
            >
              <Heart className="h-3 w-3" fill={filters.onlyFavorites ? 'currentColor' : 'none'} />
              <span>仅看收藏</span>
            </button>
          </div>
        </div>

        <div className="muse-scroll flex-1 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#e2c2d4] bg-white/60 p-8 text-center">
              <p className="font-plaque text-base font-semibold text-[#472940]">
                {outfits.length === 0 ? '衣柜里还没有衣服哦' : '没有符合筛选条件的穿搭'}
              </p>
              <p className="text-xs text-[#88627c]">
                {outfits.length === 0
                  ? '把 Muse 生成的参考图上传进来，即可按天气和心情自动推荐！'
                  : '试试放宽筛选条件，或添加一套新衣服。'}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAddOutfit();
                }}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e26193] to-[#a981cf] px-4 py-2 text-xs font-semibold text-white shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>添加新衣服</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {filtered.map((outfit) => {
                const active = outfit.id === selectedId;
                const fav = favSet.has(outfit.id);
                const bd = scoreOutfit(outfit, criteria);
                return (
                  <div
                    key={outfit.id}
                    className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white/85 p-2.5 transition-all ${
                      active
                        ? 'border-[#d95284] ring-2 ring-[#f4bdd3]'
                        : 'border-[#e8d1de] hover:border-[#d6a2bc]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectOutfit(outfit.id);
                        onClose();
                      }}
                      className="flex cursor-pointer flex-col items-center text-left"
                    >
                      <div className="flex h-32 w-full items-center justify-center rounded-xl bg-[#f9eef4] p-2">
                        <img
                          src={outfit.image}
                          alt={outfit.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-auto object-contain"
                        />
                      </div>
                      <div className="mt-2 flex w-full items-center justify-between text-[10px] font-mono-spec text-[#8a5d76]">
                        <span>{outfit.code}</span>
                        <span>{bd.total}分</span>
                      </div>
                      <div className="mt-0.5 w-full truncate text-xs font-semibold text-[#341c30]">
                        {outfit.name}
                      </div>
                    </button>
                    <div className="mt-2 flex items-center justify-between border-t border-[#f2e2eb] pt-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(outfit.id)}
                        aria-label={fav ? '取消收藏' : '收藏'}
                        className="flex cursor-pointer items-center gap-1 text-[10px] text-[#8a5270] hover:text-[#d95284]"
                      >
                        <Heart className="h-3 w-3" fill={fav ? '#d95284' : 'none'} />
                        <span>{fav ? '已收藏' : '收藏'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteOutfit(outfit.id)}
                        aria-label={`删除 ${outfit.name}`}
                        className="flex cursor-pointer items-center gap-1 text-[10px] text-[#9b7288] hover:text-[#c93568]"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>移除</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
