import React, { useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import {
  MIX_BAG_OPTIONS,
  MIX_BOW_COLORS,
  MIX_HEADWEAR_OPTIONS,
  MIX_OUTER_OPTIONS,
  MIX_PERFUME_OPTIONS,
  MIX_SHOES_OPTIONS,
  MIX_SOCKS_OPTIONS,
} from '../data/wardrobeData';
import type { CustomMixLook, OutfitItem } from '../types/wardrobe';

interface MixMatchDrawerProps {
  open: boolean;
  outfits: OutfitItem[];
  activeOutfitId: string;
  savedLooks: CustomMixLook[];
  onClose: () => void;
  onSaveLook: (look: CustomMixLook) => void;
  onDeleteLook: (id: string) => void;
  onApplyLookOutfit: (outfitId: string) => void;
}

export const MixMatchDrawer: React.FC<MixMatchDrawerProps> = ({
  open,
  outfits,
  activeOutfitId,
  savedLooks,
  onClose,
  onSaveLook,
  onDeleteLook,
  onApplyLookOutfit,
}) => {
  const [baseId, setBaseId] = useState(activeOutfitId);
  const [outer, setOuter] = useState(MIX_OUTER_OPTIONS[0]);
  const [headwear, setHeadwear] = useState(MIX_HEADWEAR_OPTIONS[0]);
  const [bowColor, setBowColor] = useState(MIX_BOW_COLORS[0].label);
  const [bag, setBag] = useState(MIX_BAG_OPTIONS[0]);
  const [shoes, setShoes] = useState(MIX_SHOES_OPTIONS[0]);
  const [socks, setSocks] = useState(MIX_SOCKS_OPTIONS[0]);
  const [perfume, setPerfume] = useState(MIX_PERFUME_OPTIONS[0]);
  const [lookName, setLookName] = useState('');
  const [note, setNote] = useState('');
  const [nameError, setNameError] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  if (!open) return null;

  const baseOutfit = outfits.find((o) => o.id === baseId) ?? outfits[0];
  const selectedBowHex =
    MIX_BOW_COLORS.find((b) => b.label === bowColor)?.hex ?? '#23181c';

  const handleSave = () => {
    if (!lookName.trim()) {
      setNameError('先给这套叠穿灵感起个可爱的名字吧');
      return;
    }
    setNameError('');
    const look: CustomMixLook = {
      id: `mix-${Date.now()}`,
      name: lookName.trim(),
      baseOutfitId: baseOutfit.id,
      outer,
      headwear,
      bowColor,
      bag,
      shoes,
      socks,
      perfume,
      note: note.trim(),
      createdAt: Date.now(),
    };
    onSaveLook(look);
    setLookName('');
    setNote('');
    setSavedBanner(true);
    window.setTimeout(() => setSavedBanner(false), 1800);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="叠穿搭配台"
      className="fixed inset-0 z-50 flex justify-end bg-[#1c0d13]/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="muse-scroll flex h-full w-full max-w-[660px] flex-col border-l-2 border-[#5e313d] bg-[#f6e5df] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#5e313d]/20 px-6 py-4">
          <div>
            <h2 className="font-plaque text-xl font-bold text-[#2f161f]">叠穿搭配台</h2>
            <p className="text-xs text-[#6d3d4b]">
              自由组合外套、蝴蝶结发色、鞋袜与香氛，保存你的专属公式
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭叠穿搭配台"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#49222d] hover:bg-[#5e313d]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="muse-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Top Live Preview Board */}
          <div className="flex flex-col gap-4 rounded-2xl border border-[#5e313d]/25 bg-gradient-to-br from-[#894d62] to-[#562a3a] p-4 text-[#fbf0eb] sm:flex-row sm:items-center">
            <div className="relative flex h-[200px] w-[150px] shrink-0 items-center justify-center self-center rounded-xl bg-[#fbf0eb]/10 p-2">
              <img
                src={baseOutfit.image}
                alt={baseOutfit.name}
                className="h-full w-auto object-contain drop-shadow-[0_10px_16px_rgba(20,6,12,0.5)]"
              />
              <span
                title={`蝴蝶结色：${bowColor}`}
                style={{ backgroundColor: selectedBowHex }}
                className="absolute right-2 top-2 h-4 w-4 rounded-full border border-[#fbf0eb]/70"
              />
            </div>

            <div className="flex-1 space-y-1.5 text-xs">
              <div className="font-mono-spec text-[11px] text-[#f5d0dc]">
                {baseOutfit.code} · 实时搭配清单
              </div>
              <div className="font-plaque text-lg font-semibold text-white">
                {baseOutfit.name}
              </div>
              <ul className="space-y-0.5 text-[#f9e7ee]/90">
                <li>外搭：{outer}</li>
                <li>头饰：{headwear}（{bowColor}系）</li>
                <li>包袋：{bag}</li>
                <li>鞋袜：{shoes} + {socks}</li>
                <li>香氛：{perfume}</li>
              </ul>
            </div>
          </div>

          {/* Selector Grid */}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="mix-base" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                主裙装底片
              </label>
              <select
                id="mix-base"
                value={baseId}
                onChange={(e) => setBaseId(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {outfits.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{String(o.number).padStart(2, '0')} {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mix-outer" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                外搭层
              </label>
              <select
                id="mix-outer"
                value={outer}
                onChange={(e) => setOuter(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {MIX_OUTER_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mix-head" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                帽饰 / 发饰
              </label>
              <select
                id="mix-head"
                value={headwear}
                onChange={(e) => setHeadwear(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {MIX_HEADWEAR_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mix-bag" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                包袋
              </label>
              <select
                id="mix-bag"
                value={bag}
                onChange={(e) => setBag(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {MIX_BAG_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mix-shoes" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                鞋履
              </label>
              <select
                id="mix-shoes"
                value={shoes}
                onChange={(e) => setShoes(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {MIX_SHOES_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="mix-socks" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
                袜饰
              </label>
              <select
                id="mix-socks"
                value={socks}
                onChange={(e) => setSocks(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              >
                {MIX_SOCKS_OPTIONS.map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Bow Accent Swatches */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#3a1c26]">
              蝴蝶结丝带色号
            </span>
            <div className="flex flex-wrap gap-2">
              {MIX_BOW_COLORS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => setBowColor(c.label)}
                  className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ${
                    bowColor === c.label
                      ? 'border-[#d83a76] bg-[#d83a76]/12 text-[#341c23]'
                      : 'border-[#5e313d]/20 bg-[#fff8f5] text-[#552c38]'
                  }`}
                >
                  <span
                    style={{ backgroundColor: c.hex }}
                    className="h-3.5 w-3.5 rounded-full border border-[#3a1c26]/40"
                  />
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="mix-perfume" className="mb-1 block text-xs font-semibold text-[#3a1c26]">
              今日香氛
            </label>
            <select
              id="mix-perfume"
              value={perfume}
              onChange={(e) => setPerfume(e.target.value)}
              className="w-full rounded-xl border border-[#5e313d]/30 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
            >
              {MIX_PERFUME_OPTIONS.map((o) => (
                <option key={o} value={o}>{o}</option>
              ))}
            </select>
          </div>

          {/* Save Look Box */}
          <div className="space-y-2.5 border-t border-[#5e313d]/20 pt-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={lookName}
                onChange={(e) => {
                  setLookName(e.target.value);
                  if (nameError) setNameError('');
                }}
                placeholder="给这套叠穿配方起名（例如：周五美术馆约会）"
                aria-label="叠穿配方名称"
                className="flex-1 rounded-xl border border-[#5e313d]/35 bg-[#fff8f5] px-3 py-2 text-xs text-[#2f161f]"
              />
              <button
                type="button"
                onClick={handleSave}
                className="flex cursor-pointer items-center justify-center gap-1 rounded-xl bg-[#d83a76] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b8285e] whitespace-nowrap"
              >
                {savedBanner ? <Check className="h-3.5 w-3.5" /> : null}
                <span>{savedBanner ? '已保存' : '保存公式'}</span>
              </button>
            </div>
            {nameError && <p className="text-xs text-[#a61d40]">{nameError}</p>}
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="可选备注：适合什么场合或天气..."
              aria-label="叠穿备注"
              className="w-full rounded-xl border border-[#5e313d]/25 bg-[#fff8f5] px-3 py-1.5 text-xs text-[#2f161f]"
            />
          </div>

          {/* Saved Formulas List */}
          <div className="space-y-2 border-t border-[#5e313d]/20 pt-4">
            <h3 className="text-xs font-semibold text-[#47212c]">
              已保存的搭配公式（{savedLooks.length}）
            </h3>
            {savedLooks.length === 0 ? (
              <p className="text-xs text-[#7c4e5b]">还没有保存过叠穿配方，挑一套喜欢的存下来吧。</p>
            ) : (
              <div className="space-y-2">
                {savedLooks.map((look) => {
                  const base = outfits.find((o) => o.id === look.baseOutfitId);
                  return (
                    <div
                      key={look.id}
                      className="flex items-center gap-3 rounded-xl border border-[#5e313d]/20 bg-[#fff8f5] p-2.5"
                    >
                      {base && (
                        <img
                          src={base.image}
                          alt={base.name}
                          className="h-14 w-10 shrink-0 object-contain"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-xs font-semibold text-[#2f161f]">
                          {look.name}
                        </div>
                        <div className="truncate text-[11px] text-[#6d3d4b]">
                          {look.outer} · {look.headwear} · {look.bowColor}
                        </div>
                        {look.note && (
                          <div className="truncate text-[10px] text-[#8b5c69]">{look.note}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onApplyLookOutfit(look.baseOutfitId);
                          onClose();
                        }}
                        className="cursor-pointer rounded-lg bg-[#4f2432] px-2.5 py-1 text-[11px] font-medium text-[#fbf0eb] whitespace-nowrap"
                      >
                        换上
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteLook(look.id)}
                        aria-label={`删除搭配公式${look.name}`}
                        className="cursor-pointer rounded-lg p-1.5 text-[#9a2844] hover:bg-[#9a2844]/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
