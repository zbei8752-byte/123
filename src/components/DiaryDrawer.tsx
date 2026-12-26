import React, { useMemo, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { DIARY_STICKERS, MOOD_META, MOOD_ORDER, WEATHER_META } from '../data/wardrobeData';
import type { DiaryEntry, OutfitItem, WardrobeCriteria } from '../types/wardrobe';
import { computeWardrobeStats, getTodayIsoDate } from '../utils/gravityEngine';

interface DiaryDrawerProps {
  open: boolean;
  outfits: OutfitItem[];
  diary: DiaryEntry[];
  favorites: string[];
  activeOutfitId: string;
  criteria: WardrobeCriteria;
  onClose: () => void;
  onSaveEntry: (entry: DiaryEntry) => void;
  onDeleteEntry: (date: string) => void;
  onSelectOutfit: (id: string) => void;
}

export const DiaryDrawer: React.FC<DiaryDrawerProps> = ({
  open,
  outfits,
  diary,
  favorites,
  activeOutfitId,
  criteria,
  onClose,
  onSaveEntry,
  onDeleteEntry,
  onSelectOutfit,
}) => {
  const today = getTodayIsoDate();
  const [selectedDate, setSelectedDate] = useState(today);
  const existing = diary.find((d) => d.date === selectedDate);
  const [note, setNote] = useState(existing?.note ?? '');
  const [sticker, setSticker] = useState(existing?.sticker ?? DIARY_STICKERS[0]);
  const [outfitId, setOutfitId] = useState(existing?.outfitId ?? activeOutfitId);

  const stats = useMemo(
    () => computeWardrobeStats(outfits, diary, favorites, today),
    [outfits, diary, favorites, today],
  );

  // Build simple current-month calendar days
  const calendarDays = useMemo(() => {
    const [y, m] = today.split('-').map(Number);
    const total = new Date(y, m, 0).getDate();
    const firstDow = new Date(y, m - 1, 1).getDay();
    const days: (string | null)[] = Array.from({ length: firstDow }, () => null);
    for (let d = 1; d <= total; d += 1) {
      days.push(`${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return { year: y, month: m, days };
  }, [today]);

  if (!open) return null;

  const diaryByDate = new Map(diary.map((e) => [e.date, e]));

  const selectDay = (date: string) => {
    setSelectedDate(date);
    const entry = diaryByDate.get(date);
    setNote(entry?.note ?? '');
    setSticker(entry?.sticker ?? DIARY_STICKERS[0]);
    setOutfitId(entry?.outfitId ?? activeOutfitId);
  };

  const handleSave = () => {
    onSaveEntry({
      date: selectedDate,
      outfitId,
      weather: criteria.weather,
      mood: criteria.mood,
      energy: criteria.energy,
      accessoryIds: [],
      note: note.trim(),
      sticker,
      createdAt: Date.now(),
    });
  };

  const totalMoodLogs = Object.values(stats.moodDistribution).reduce((s, n) => s + n, 0) || 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="穿搭手账与统计"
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
            <h2 className="font-plaque text-xl font-bold text-[#2f161f]">穿搭手账</h2>
            <p className="text-xs text-[#6d3d4b]">
              记录每日 OOTD、贴纸与心情，本地自动保存
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭穿搭手账"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#49222d] hover:bg-[#5e313d]/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="muse-scroll flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Compact Metrics Strip */}
          <div className="grid grid-cols-3 gap-3 border-b border-[#5e313d]/20 pb-4 text-center">
            <div>
              <div className="font-mono-spec text-2xl font-bold text-[#a32256]">
                {stats.totalLoggedDays}
              </div>
              <div className="text-[11px] text-[#6d3d4b]">已打卡天数</div>
            </div>
            <div>
              <div className="font-mono-spec text-2xl font-bold text-[#a32256]">
                {stats.currentStreak}
              </div>
              <div className="text-[11px] text-[#6d3d4b]">连续记录天</div>
            </div>
            <div>
              <div className="font-mono-spec text-sm font-bold text-[#2f161f] leading-8 truncate">
                {stats.mostWornOutfit ? stats.mostWornOutfit.outfit.code : '—'}
              </div>
              <div className="text-[11px] text-[#6d3d4b]">
                {stats.mostWornOutfit ? `最爱（${stats.mostWornOutfit.count}次）` : '待解锁最爱'}
              </div>
            </div>
          </div>

          {/* Monthly Stamp Calendar */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-plaque text-sm font-semibold text-[#341c23]">
                {calendarDays.year} 年 {calendarDays.month} 月
              </h3>
              <span className="font-mono-spec text-[11px] text-[#7c4e5b]">点击日期编辑</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-[#7c4e5b]">
              {['日', '一', '二', '三', '四', '五', '六'].map((d) => (
                <div key={d} className="py-1 font-medium">{d}</div>
              ))}
              {calendarDays.days.map((date, idx) => {
                if (!date) return <div key={`empty-${idx}`} />;
                const entry = diaryByDate.get(date);
                const isSelected = date === selectedDate;
                const isToday = date === today;
                const dayNum = Number(date.slice(-2));
                const o = entry ? outfits.find((x) => x.id === entry.outfitId) : null;
                return (
                  <button
                    key={date}
                    type="button"
                    onClick={() => selectDay(date)}
                    aria-label={`${date}${entry ? ` 已穿${o?.name ?? ''}` : ''}`}
                    className={`relative flex h-12 cursor-pointer flex-col items-center justify-center rounded-xl border text-[11px] transition-colors ${
                      isSelected
                        ? 'border-[#d83a76] bg-[#d83a76]/15 font-semibold text-[#2f161f]'
                        : isToday
                          ? 'border-[#7c3d51]/50 bg-[#fff8f5]'
                          : 'border-transparent bg-[#fff8f5]/70 hover:bg-[#fff8f5]'
                    }`}
                  >
                    <span className="font-mono-spec leading-none">{dayNum}</span>
                    {entry ? (
                      <span className="mt-0.5 text-sm leading-none">{entry.sticker}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Editor */}
          <div className="space-y-3 rounded-2xl border border-[#5e313d]/20 bg-[#fff8f5] p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-spec text-xs font-semibold text-[#4f2432]">
                {selectedDate} 手账记录
              </span>
              {diaryByDate.has(selectedDate) && (
                <button
                  type="button"
                  onClick={() => onDeleteEntry(selectedDate)}
                  className="flex cursor-pointer items-center gap-1 text-[11px] text-[#9f2341] hover:underline"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>移除</span>
                </button>
              )}
            </div>

            <div>
              <label htmlFor="diary-outfit" className="mb-1 block text-xs text-[#6d3d4b]">
                当天穿搭
              </label>
              <select
                id="diary-outfit"
                value={outfitId}
                onChange={(e) => setOutfitId(e.target.value)}
                className="w-full rounded-xl border border-[#5e313d]/30 bg-white px-3 py-2 text-xs text-[#2f161f]"
              >
                {outfits.map((o) => (
                  <option key={o.id} value={o.id}>
                    #{String(o.number).padStart(2, '0')} {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="mb-1 block text-xs text-[#6d3d4b]">今日心情贴纸</span>
              <div className="flex flex-wrap gap-1.5">
                {DIARY_STICKERS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSticker(s)}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border text-base ${
                      sticker === s
                        ? 'border-[#d83a76] bg-[#d83a76]/15'
                        : 'border-[#5e313d]/15 bg-white hover:bg-[#f5e3dc]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="diary-note" className="mb-1 block text-xs text-[#6d3d4b]">
                今日碎碎念
              </label>
              <textarea
                id="diary-note"
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="记录今天去了哪里、收到什么夸奖、风吹起来舒不舒服..."
                className="w-full rounded-xl border border-[#5e313d]/30 bg-white px-3 py-2 text-xs text-[#2f161f]"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleSave}
                className="cursor-pointer rounded-xl bg-[#4f2432] px-4 py-2 text-xs font-semibold text-[#fbf0eb] hover:bg-[#3a1824]"
              >
                保存这一天
              </button>
            </div>
          </div>

          {/* Mood Distribution Bars */}
          {diary.length > 0 && (
            <div className="space-y-2 border-t border-[#5e313d]/20 pt-4">
              <h3 className="text-xs font-semibold text-[#47212c]">最近的心情光谱</h3>
              {MOOD_ORDER.map((m) => {
                const count = stats.moodDistribution[m];
                const pct = Math.round((count / totalMoodLogs) * 100);
                return (
                  <div key={m} className="flex items-center gap-2 text-xs text-[#552b38]">
                    <span className="w-10">{MOOD_META[m].short}</span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#5e313d]/12">
                      <div
                        className="h-full rounded-full bg-[#d83a76]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono-spec w-10 text-right text-[11px]">{count}次</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recent Logs List */}
          {diary.length > 0 && (
            <div className="space-y-2 border-t border-[#5e313d]/20 pt-4">
              <h3 className="text-xs font-semibold text-[#47212c]">最近打卡</h3>
              <div className="space-y-2">
                {[...diary]
                  .sort((a, b) => b.date.localeCompare(a.date))
                  .slice(0, 6)
                  .map((entry) => {
                    const o = outfits.find((x) => x.id === entry.outfitId);
                    return (
                      <button
                        key={entry.date}
                        type="button"
                        onClick={() => {
                          if (o) onSelectOutfit(o.id);
                          selectDay(entry.date);
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-[#5e313d]/15 bg-[#fff8f5] p-2.5 text-left hover:border-[#a34c64]"
                      >
                        <span className="text-xl">{entry.sticker}</span>
                        {o && (
                          <img src={o.image} alt={o.name} className="h-10 w-8 object-contain" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-[11px] text-[#7c4e5b]">
                            <span className="font-mono-spec">{entry.date}</span>
                            <span>{WEATHER_META[entry.weather].short}</span>
                            <span>{MOOD_META[entry.mood].short}</span>
                          </div>
                          <div className="truncate text-xs font-semibold text-[#2f161f]">
                            {o?.name ?? '未知穿搭'}
                          </div>
                          {entry.note && (
                            <div className="truncate text-[11px] text-[#6d3d4b]">{entry.note}</div>
                          )}
                        </div>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
