import React, { useRef, useState } from 'react';
import { ImagePlus, Sparkles, Upload, X } from 'lucide-react';
import { MOOD_META, MOOD_ORDER, WEATHER_META, WEATHER_ORDER } from '../data/wardrobeData';
import type {
  CustomOutfitDraft,
  MoodKey,
  OutfitItem,
  WeatherKey,
} from '../types/wardrobe';
import { buildOutfitFromDraft, validateCustomOutfitDraft } from '../utils/gravityEngine';

interface AddOutfitModalProps {
  open: boolean;
  existingCount: number;
  onClose: () => void;
  onCreate: (outfit: OutfitItem, wornDataUrl?: string) => void;
}

const PALETTE_PRESETS: Array<{ label: string; c1: string; c2: string }> = [
  { label: '芭蕾粉白', c1: '#f0b6c9', c2: '#5c3c4f' },
  { label: '香芋奶油', c1: '#c8b2e6', c2: '#4f3d69' },
  { label: '黑曜玫瑰', c1: '#352630', c2: '#e288a8' },
  { label: '冰透海盐', c1: '#9fc5df', c2: '#3f5369' },
  { label: '焦糖奶昔', c1: '#e0be9c', c2: '#6b4d3e' },
];

const INITIAL_DRAFT: CustomOutfitDraft = {
  name: '',
  subtitle: '',
  category: '连衣裙',
  weathers: ['sunny'],
  moods: ['sweet'],
  energyMin: 30,
  energyMax: 85,
  warmth: 3,
  sweetness: 4,
  primaryColor: '#f0b6c9',
  secondaryColor: '#5c3c4f',
  dressName: '',
  shoes: '',
  bag: '',
  perfumePairing: '',
  luckyWhisper: '',
  templateImage: '',
};

/** Compress uploaded PNG/JPG/WebP via canvas so localStorage persists smoothly. */
function compressImageFile(file: File, maxHeight: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) return reject(new Error('图片内容为空'));
      const img = new Image();
      img.onerror = () => reject(new Error('图片解析失败'));
      img.onload = () => {
        const scale = img.height > maxHeight ? maxHeight / img.height : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(rawUrl);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export const AddOutfitModal: React.FC<AddOutfitModalProps> = ({
  open,
  existingCount,
  onClose,
  onCreate,
}) => {
  const [draft, setDraft] = useState<CustomOutfitDraft>(INITIAL_DRAFT);
  const [outerPiece, setOuterPiece] = useState('');
  const [topPiece, setTopPiece] = useState('');
  const [headwearPiece, setHeadwearPiece] = useState('');
  const [socksPiece, setSocksPiece] = useState('');
  const [wornPreview, setWornPreview] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const outfitInputRef = useRef<HTMLInputElement>(null);
  const wornInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const toggleWeather = (key: WeatherKey) => {
    setDraft((prev) => ({
      ...prev,
      weathers: prev.weathers.includes(key)
        ? prev.weathers.filter((w) => w !== key)
        : [...prev.weathers, key],
    }));
  };

  const toggleMood = (key: MoodKey) => {
    setDraft((prev) => ({
      ...prev,
      moods: prev.moods.includes(key)
        ? prev.moods.filter((m) => m !== key)
        : [...prev.moods, key],
    }));
  };

  const handleOutfitFile = async (file: File) => {
    try {
      const url = await compressImageFile(file, 720);
      setDraft((prev) => ({ ...prev, templateImage: url }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    } catch {
      setErrors((prev) => ({ ...prev, image: '图片加载失败，请换一张 PNG/JPG 重试' }));
    }
  };

  const handleWornFile = async (file: File) => {
    try {
      const url = await compressImageFile(file, 900);
      setWornPreview(url);
    } catch {
      // ignore optional preview failure
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedDraft: CustomOutfitDraft = {
      ...draft,
      dressName: draft.dressName.trim() || draft.name.trim(),
    };
    const nextErrors = validateCustomOutfitDraft(normalizedDraft);
    if (!draft.templateImage) {
      nextErrors.image = '请先上传一张衣服参考图';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const base = buildOutfitFromDraft(normalizedDraft, existingCount);
    const enriched: OutfitItem = {
      ...base,
      image: draft.templateImage,
      wornImage: wornPreview || undefined,
      pieces: {
        ...base.pieces,
        outer: outerPiece.trim() || undefined,
        top: topPiece.trim() || base.pieces.top,
        headwear: headwearPiece.trim() || base.pieces.headwear,
        socks: socksPiece.trim() || base.pieces.socks,
      },
    };
    onCreate(enriched, wornPreview || undefined);

    // Reset form for next upload
    setDraft(INITIAL_DRAFT);
    setOuterPiece('');
    setTopPiece('');
    setHeadwearPiece('');
    setSocksPiece('');
    setWornPreview('');
    setErrors({});
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="添加新衣服到衣柜"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231528]/45 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="enamel-plaque anim-plate-enter muse-scroll relative flex max-h-[92vh] w-full max-w-[740px] flex-col gap-4 overflow-y-auto rounded-[28px] p-5 text-[#382135] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#d4a5bc]/35 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#b4587f]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>ADD TO WARDROBE</span>
            </div>
            <h2 className="font-plaque mt-0.5 text-xl font-bold text-[#321c2e]">
              添加新衣服 · 第 {existingCount + 1} 套
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭添加窗口"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#d4a5bc]/50 bg-white/80 text-[#5c3650] hover:bg-[#fceaf1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Image Uploads Row */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Flat-lay / Cutout Outfit Image (Required) */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#472940]">
              衣服参考图 <span className="text-[#c94375]">*</span>
            </span>
            <input
              ref={outfitInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleOutfitFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => outfitInputRef.current?.click()}
              className="group flex h-[156px] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-[#d8a2bb] bg-white/65 p-3 transition-all hover:border-[#d64f82] hover:bg-[#fff5f9]"
            >
              {draft.templateImage ? (
                <img
                  src={draft.templateImage}
                  alt="已上传的衣服参考图预览"
                  className="h-full w-auto object-contain"
                />
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fce6ef] text-[#c94d7c]">
                    <ImagePlus className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-[#4c2d45]">
                    点击上传平铺图 / 扣图
                  </span>
                  <span className="text-[10px] text-[#8a657d]">
                    推荐透明底 PNG，展示在衣架与中央
                  </span>
                </>
              )}
            </button>
            {errors.image && (
              <p className="mt-1 text-[11px] font-medium text-[#c23166]">{errors.image}</p>
            )}
          </div>

          {/* Optional Worn-Portrait Image */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#472940]">
              人物上身效果图 <span className="font-normal text-[#8e6a82]">(可选，可稍后补)</span>
            </span>
            <input
              ref={wornInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleWornFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => wornInputRef.current?.click()}
              className="group flex h-[156px] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-[#d2c0e0] bg-white/60 p-3 transition-all hover:border-[#9e7bc9] hover:bg-[#f8f3ff]"
            >
              {wornPreview ? (
                <img
                  src={wornPreview}
                  alt="已上传的上身效果图预览"
                  className="h-full w-auto object-contain"
                />
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f0e9fa] text-[#8a6bb8]">
                    <Upload className="h-5 w-5" />
                  </div>
                  <span className="text-xs font-semibold text-[#4c2d45]">
                    上传 Muse 穿上后的立绘
                  </span>
                  <span className="text-[10px] text-[#8a657d]">
                    选中这套时将自动替换中央人物
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Name & Category */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.5fr_1fr]">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#472940]">
              套装名称 <span className="text-[#c94375]">*</span>
            </span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) => setDraft((p) => ({ ...p, name: e.target.value }))}
              placeholder="例如：樱花奶油蕾丝茶歇裙"
              className="w-full rounded-xl border border-[#d7b2c5] bg-white/85 px-3 py-2 text-xs text-[#341c2f] outline-none focus:border-[#cf4f82] focus:ring-2 focus:ring-[#f4b7cf]/50"
            />
            {errors.name && (
              <p className="mt-1 text-[11px] font-medium text-[#c23166]">{errors.name}</p>
            )}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-semibold text-[#472940]">服装分类</span>
            <select
              value={draft.category}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  category: e.target.value as CustomOutfitDraft['category'],
                }))
              }
              className="w-full rounded-xl border border-[#d7b2c5] bg-white/85 px-3 py-2 text-xs text-[#341c2f] outline-none focus:border-[#cf4f82]"
            >
              <option value="连衣裙">连衣裙</option>
              <option value="套装">套装</option>
              <option value="学院风">学院风</option>
              <option value="茶歇裙">茶歇裙</option>
              <option value="外套叠穿">外套叠穿</option>
            </select>
          </label>
        </div>

        {/* Palette Presets */}
        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[#472940]">
            主题配色（自动给周围轨道配饰染色）
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {PALETTE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setDraft((d) => ({ ...d, primaryColor: p.c1, secondaryColor: p.c2 }))}
                className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                  draft.primaryColor === p.c1 && draft.secondaryColor === p.c2
                    ? 'border-[#d64f82] bg-[#fff0f6] text-[#8d2c54]'
                    : 'border-[#dfbfd0] bg-white/75 text-[#5c3950] hover:bg-white'
                }`}
              >
                <span className="h-3 w-3 rounded-full border border-white/80 shadow-sm" style={{ backgroundColor: p.c1 }} />
                <span className="h-3 w-3 -ml-2 rounded-full border border-white/80 shadow-sm" style={{ backgroundColor: p.c2 }} />
                <span>{p.label}</span>
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1.5">
              <input
                type="color"
                aria-label="主色调"
                value={draft.primaryColor}
                onChange={(e) => setDraft((d) => ({ ...d, primaryColor: e.target.value }))}
                className="h-6 w-6 cursor-pointer rounded border border-[#d7b2c5] bg-transparent p-0"
              />
              <input
                type="color"
                aria-label="辅色调"
                value={draft.secondaryColor}
                onChange={(e) => setDraft((d) => ({ ...d, secondaryColor: e.target.value }))}
                className="h-6 w-6 cursor-pointer rounded border border-[#d7b2c5] bg-transparent p-0"
              />
            </div>
          </div>
        </div>

        {/* Weather & Mood Multi-select */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#472940]">适配天气</span>
            <div className="flex flex-wrap gap-1.5">
              {WEATHER_ORDER.map((w) => {
                const active = draft.weathers.includes(w);
                return (
                  <button
                    key={w}
                    type="button"
                    onClick={() => toggleWeather(w)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#cf4f82] bg-[#d65587] text-white'
                        : 'border-[#dfbfd0] bg-white/75 text-[#5c3950] hover:bg-[#fceaf1]'
                    }`}
                  >
                    {WEATHER_META[w].short}
                  </button>
                );
              })}
            </div>
            {errors.weathers && (
              <p className="mt-1 text-[11px] font-medium text-[#c23166]">{errors.weathers}</p>
            )}
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-[#472940]">适配心情</span>
            <div className="flex flex-wrap gap-1.5">
              {MOOD_ORDER.map((m) => {
                const active = draft.moods.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMood(m)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active
                        ? 'border-[#9673c4] bg-[#9b7bc9] text-white'
                        : 'border-[#d6c6e4] bg-white/75 text-[#543f69] hover:bg-[#f2ecfa]'
                    }`}
                  >
                    {MOOD_META[m].short}
                  </button>
                );
              })}
            </div>
            {errors.moods && (
              <p className="mt-1 text-[11px] font-medium text-[#c23166]">{errors.moods}</p>
            )}
          </div>
        </div>

        {/* Orbiting Accessory Pieces */}
        <div className="rounded-2xl border border-[#dfbfd0]/70 bg-white/55 p-3.5">
          <span className="mb-2 block text-xs font-semibold text-[#472940]">
            配套单品 <span className="font-normal text-[#8e6a82]">(会自动同步为周围 8 个轨道配饰)</span>
          </span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <input
              type="text"
              value={outerPiece}
              onChange={(e) => setOuterPiece(e.target.value)}
              placeholder="外套（如：奶油短风衣）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={topPiece}
              onChange={(e) => setTopPiece(e.target.value)}
              placeholder="上装（如：蕾丝泡泡袖）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={draft.dressName}
              onChange={(e) => setDraft((p) => ({ ...p, dressName: e.target.value }))}
              placeholder="裙装 / 下装"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={draft.bag}
              onChange={(e) => setDraft((p) => ({ ...p, bag: e.target.value }))}
              placeholder="包袋（如：珍珠腋下包）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={headwearPiece}
              onChange={(e) => setHeadwearPiece(e.target.value)}
              placeholder="头饰（如：粉纱蝴蝶结）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={draft.shoes}
              onChange={(e) => setDraft((p) => ({ ...p, shoes: e.target.value }))}
              placeholder="鞋履（如：玛丽珍短靴）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
          </div>
          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={socksPiece}
              onChange={(e) => setSocksPiece(e.target.value)}
              placeholder="袜饰（如：木耳边白短袜）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
            <input
              type="text"
              value={draft.luckyWhisper}
              onChange={(e) => setDraft((p) => ({ ...p, luckyWhisper: e.target.value }))}
              placeholder="穿搭小语 / 备注（选填）"
              className="rounded-lg border border-[#dfc3d2] bg-white/85 px-2.5 py-1.5 text-[11px] outline-none focus:border-[#cf4f82]"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#d7b2c5] bg-white/80 px-4 py-2 text-xs font-semibold text-[#5a3650] hover:bg-white"
          >
            取消
          </button>
          <button
            type="submit"
            className="cursor-pointer rounded-xl bg-gradient-to-r from-[#df6191] via-[#cc6da5] to-[#a981cf] px-5 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(208,96,144,0.34)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            挂入衣柜
          </button>
        </div>
      </form>
    </div>
  );
};
