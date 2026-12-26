import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, Heart, Plus, X } from 'lucide-react';
import type { OutfitItem } from '../types/wardrobe';

interface WardrobeRackProps {
  outfits: OutfitItem[];
  selectedId: string;
  favorites: string[];
  kittenBubble: string | null;
  onSelect: (id: string) => void;
  onOpenSpecimen: (id: string) => void;
  onOpenAddOutfit: () => void;
  onClickKitten: () => void;
  onDismissBubble: () => void;
}

/**
 * Luminous porcelain-glass hanging wardrobe rack with peeking white kitten Mimi
 * and an always-accessible "+ 添加新衣服" button so Muse can curate her collection anytime.
 */
export const WardrobeRack: React.FC<WardrobeRackProps> = ({
  outfits,
  selectedId,
  favorites,
  kittenBubble,
  onSelect,
  onOpenSpecimen,
  onOpenAddOutfit,
  onClickKitten,
  onDismissBubble,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const favSet = new Set(favorites);

  const nudgeScroll = (dir: -1 | 1) => {
    scrollRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <section
      aria-label="衣柜挂衣架"
      className="relative flex w-full items-end"
    >
      {/* Peeking Fluffy White Kitten Mascot resting paws on top-left edge */}
      <div className="absolute -top-[62px] left-5 z-30 flex items-end sm:left-6 sm:-top-[68px]">
        <button
          type="button"
          onClick={onClickKitten}
          aria-label="点击猫咪Mimi获取今日穿搭小建议"
          title="点我获取喵喵穿搭签！"
          className="group relative cursor-pointer transition-transform duration-200 hover:-translate-y-1 focus-visible:outline-none"
        >
          <img
            src="/assets/muse-kitten.png"
            alt="趴在衣架边缘的白色小猫 Mimi"
            referrerPolicy="no-referrer"
            className="h-[74px] w-auto object-contain drop-shadow-[0_8px_12px_rgba(116,66,98,0.22)] sm:h-[84px]"
          />
        </button>

        {kittenBubble && (
          <div
            role="status"
            className="enamel-plaque anim-plate-enter relative mb-8 ml-1.5 flex max-w-[215px] items-start gap-1.5 rounded-2xl px-3 py-1.5 text-[11px] leading-snug text-[#392035] sm:mb-7 sm:max-w-[240px]"
          >
            <span className="flex-1">{kittenBubble}</span>
            <button
              type="button"
              onClick={onDismissBubble}
              aria-label="关闭猫咪提示"
              className="mt-0.5 shrink-0 cursor-pointer text-[#8a5d76] hover:text-[#392035]"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      {/* Porcelain-Pearl Glass Hanging Rack Frame */}
      <div className="enamel-plaque relative flex w-full items-center rounded-[24px] px-2.5 pt-3.5 pb-2.5 sm:px-3.5">
        {/* Champagne-Gold Hanging Rod Line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18px] right-12 left-12 h-[2px] rounded-full bg-gradient-to-r from-[#dfb8ca]/50 via-[#d8b47c] to-[#dfb8ca]/50 opacity-75"
        />

        {outfits.length > 0 && (
          <button
            type="button"
            onClick={() => nudgeScroll(-1)}
            aria-label="向左滚动衣架"
            className="z-10 flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#7d4e6a] hover:bg-[#f6e4ee]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}

        {/* Scrollable Dress Rail OR Clean Empty Invitation */}
        <div
          ref={scrollRef}
          className={`muse-scroll flex flex-1 items-center gap-1.5 overflow-x-auto px-1 pb-0.5 ${
            outfits.length === 0 ? 'justify-center py-2.5' : ''
          }`}
        >
          {outfits.length === 0 ? (
            <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#6f4863]">
              <span>衣柜已清空，等待 Muse 挂入专属穿搭参考图</span>
              <button
                type="button"
                onClick={onOpenAddOutfit}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e26193] via-[#c771ac] to-[#a384d1] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(202,94,144,0.28)] transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_22px_rgba(202,94,144,0.38)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>添加新衣服</span>
              </button>
            </div>
          ) : (
            <>
              {outfits.map((outfit) => {
                const active = outfit.id === selectedId;
                const fav = favSet.has(outfit.id);
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => onSelect(outfit.id)}
                    onDoubleClick={() => onOpenSpecimen(outfit.id)}
                    aria-label={`选择第${outfit.number}套：${outfit.name}`}
                    aria-pressed={active}
                    title={`#${outfit.number} ${outfit.name}\n单击切换 / 双击看详情`}
                    className={`group relative flex min-w-[62px] shrink-0 cursor-pointer flex-col items-center rounded-xl px-1 pt-1.5 pb-1 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284] ${
                      active
                        ? 'bg-[#fae6f0] ring-2 ring-[#d95284]'
                        : 'hover:bg-[#f7ecf3]'
                    }`}
                  >
                    {fav && (
                      <Heart
                        className="absolute right-0.5 top-1 h-2.5 w-2.5 text-[#d95284]"
                        fill="currentColor"
                        aria-hidden="true"
                      />
                    )}
                    <div className="flex h-[68px] w-[48px] items-center justify-center transition-transform duration-150 group-hover:-translate-y-1">
                      <img
                        src={outfit.image}
                        alt={outfit.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain drop-shadow-[0_3px_6px_rgba(92,48,78,0.18)]"
                      />
                    </div>
                    <span
                      className={`font-mono-spec mt-0.5 text-[11px] font-semibold leading-none ${
                        active ? 'text-[#bd346b]' : 'text-[#6c4460]'
                      }`}
                    >
                      {outfit.number}
                    </span>
                  </button>
                );
              })}

              {/* Always-available "+ 添加新衣服" Slot at the end of the rack */}
              <button
                type="button"
                onClick={onOpenAddOutfit}
                aria-label="添加新衣服"
                title="点击添加新的衣服参考图到衣柜"
                className="group flex h-[92px] min-w-[82px] shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#dca8c1] bg-[#fff7fb]/75 px-2 transition-all hover:border-[#d95284] hover:bg-[#ffedf5]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#eb6fa0] to-[#a981cf] text-white shadow-sm transition-transform group-hover:scale-110">
                  <Plus className="h-4 w-4" />
                </span>
                <span className="whitespace-nowrap text-[10px] font-semibold text-[#8c4166]">
                  添加新衣服
                </span>
              </button>
            </>
          )}
        </div>

        {outfits.length > 0 && (
          <button
            type="button"
            onClick={() => nudgeScroll(1)}
            aria-label="向右滚动衣架"
            className="z-10 flex h-8 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#7d4e6a] hover:bg-[#f6e4ee]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        )}

        {/* Delicate Champagne-Pearl End Finial */}
        <div
          aria-hidden="true"
          className="ml-1.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#d8b4c6]/70 sm:flex"
          style={{
            background:
              'radial-gradient(circle at 32% 30%, #fffaf6 0%, #ead5c5 55%, #cca8b8 100%)',
          }}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-white/80 shadow-inner" />
        </div>
      </div>
    </section>
  );
};
