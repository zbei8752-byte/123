import React, { useState } from 'react';
import { Check, Copy, Printer, Shuffle, X } from 'lucide-react';
import { LUCKY_DARES, MOOD_META, WEATHER_META } from '../data/wardrobeData';
import type { GravityScoreBreakdown, OutfitItem, WardrobeCriteria } from '../types/wardrobe';
import { buildReceiptText, getTodayIsoDate } from '../utils/gravityEngine';
import { DressFormIcon, MuseRibbonIcon } from './OrbitIcons';

interface ReceiptTicketModalProps {
  open: boolean;
  outfit: OutfitItem | null;
  breakdown: GravityScoreBreakdown | null;
  criteria: WardrobeCriteria;
  accessoryNames: string[];
  onClose: () => void;
}

export const ReceiptTicketModal: React.FC<ReceiptTicketModalProps> = ({
  open,
  outfit,
  breakdown,
  criteria,
  accessoryNames,
  onClose,
}) => {
  const [dareIdx, setDareIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  if (!open || !outfit || !breakdown) return null;

  const dateStr = getTodayIsoDate();
  const luckyDare = LUCKY_DARES[dareIdx];
  const receiptText = buildReceiptText(
    outfit,
    criteria,
    breakdown,
    accessoryNames,
    dateStr,
    luckyDare,
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="G-001 穿搭小票打印机"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c0d13]/72 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-[390px] flex-col items-center gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Perforated Vintage Receipt Paper */}
        <article
          id="muse-printable-ticket"
          className="receipt-paper anim-ticket-drop relative w-full rounded-sm px-6 py-7 text-[#341c23] shadow-2xl"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭小票"
            className="absolute right-3 top-4 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#6f404d] hover:bg-[#5e313d]/10 print:hidden"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center border-b border-dashed border-[#6d3d4b]/40 pb-3 text-center">
            <MuseRibbonIcon className="h-4 w-7" />
            <div className="font-display-serif mt-1 text-2xl font-bold tracking-[0.2em] text-[#341c23]">
              MUSE
            </div>
            <div className="font-mono-spec text-[10px] tracking-[0.18em] text-[#6d3d4b]">
              FASHION ORBIT LABORATORY · {outfit.code}
            </div>
            <div className="font-mono-spec mt-1 text-[11px] text-[#5e313d]">{dateStr}</div>
          </div>

          <div className="my-4 flex items-center gap-3">
            <div className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg border border-[#5e313d]/20 bg-[#8b4d62]/15 p-1">
              <img
                src={outfit.image}
                alt={outfit.name}
                className="h-full w-auto object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-mono-spec text-[10px] text-[#7c4e5b]">
                NO.{String(outfit.number).padStart(2, '0')} · 引力契合 {breakdown.total}/100
              </div>
              <h3 className="font-plaque mt-0.5 text-base font-bold text-[#2f161f]">
                {outfit.name}
              </h3>
              <p className="mt-0.5 text-[11px] text-[#613441]">{outfit.subtitle}</p>
            </div>
          </div>

          <dl className="space-y-1.5 border-y border-dashed border-[#6d3d4b]/40 py-3 text-xs">
            <div className="flex justify-between">
              <dt className="text-[#6d3d4b]">天气</dt>
              <dd className="font-medium">{WEATHER_META[criteria.weather].label}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6d3d4b]">心情</dt>
              <dd className="font-medium">{MOOD_META[criteria.mood].label}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#6d3d4b]">社交能量</dt>
              <dd className="font-mono-spec font-semibold">{criteria.energy}%</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-[#6d3d4b]">叠穿配饰</dt>
              <dd className="text-right font-medium">
                {accessoryNames.length > 0 ? accessoryNames.join(' · ') : '极简无加配'}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="shrink-0 text-[#6d3d4b]">推荐香氛</dt>
              <dd className="text-right">{outfit.perfumePairing}</dd>
            </div>
          </dl>

          <div className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#4f2633]">
            <DressFormIcon className="h-14 w-8 shrink-0 opacity-75" />
            <div className="space-y-1">
              <p>{outfit.luckyWhisper}</p>
              <p className="font-semibold text-[#9a2252]">{luckyDare}</p>
            </div>
          </div>
        </article>

        {/* Action Buttons Below Receipt */}
        <div className="flex w-full items-center justify-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setDareIdx((i) => (i + 1) % LUCKY_DARES.length)}
            className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#f2dfd8]/40 bg-[#4f2432] px-3 py-2 text-xs font-medium text-[#fbf0eb] hover:bg-[#3a1824] whitespace-nowrap"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>抽盲盒签</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="flex cursor-pointer items-center gap-1 rounded-xl bg-[#d83a76] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#b8285e] whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? '已复制' : '复制文字'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex cursor-pointer items-center gap-1 rounded-xl border border-[#5e313d]/40 bg-[#f2dfd8] px-3 py-2 text-xs font-semibold text-[#341c23] hover:bg-white whitespace-nowrap"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>打印</span>
          </button>
        </div>
      </div>
    </div>
  );
};
