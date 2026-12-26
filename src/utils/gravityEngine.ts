import { MOOD_META, WEATHER_META } from '../data/wardrobeData';
import type {
  AccessoryKind,
  CustomOutfitDraft,
  DiaryEntry,
  GravityScoreBreakdown,
  MoodKey,
  OrbitAccessory,
  OutfitItem,
  WardrobeCriteria,
  WardrobeFilters,
  WeatherKey,
} from '../types/wardrobe';

export function clampEnergy(energy: number): number {
  if (!Number.isFinite(energy)) return 50;
  return Math.max(0, Math.min(100, Math.round(energy)));
}

/**
 * Pure gravity scoring engine: deterministically evaluates how strongly an outfit
 * is pulled by today's weather, mood, social energy, and optional orbiting accessories.
 */
export function scoreOutfit(
  outfit: OutfitItem,
  criteria: WardrobeCriteria,
  equippedAccessories: OrbitAccessory[] = [],
): GravityScoreBreakdown {
  const energy = clampEnergy(criteria.energy);
  const reasons: string[] = [];

  // Weather affinity (0–40)
  let weatherScore = 10;
  if (outfit.weathers.includes(criteria.weather)) {
    weatherScore = 40;
    reasons.push(`天气契合：${WEATHER_META[criteria.weather].short}首选`);
  } else if (
    (criteria.weather === 'snowy' && outfit.warmth >= 4) ||
    (criteria.weather === 'rainy' && outfit.warmth >= 3) ||
    (criteria.weather === 'windy' && outfit.warmth >= 3) ||
    (criteria.weather === 'sunny' && outfit.warmth <= 2)
  ) {
    weatherScore = 26;
    reasons.push(`体感适配：保暖度 ${outfit.warmth}/5`);
  } else {
    reasons.push(`跨天气叠穿建议`);
  }

  // Mood affinity (0–35)
  let moodScore = 10;
  if (outfit.moods.includes(criteria.mood)) {
    moodScore = outfit.moods[0] === criteria.mood ? 35 : 30;
    reasons.push(`心情共振：${MOOD_META[criteria.mood].short}`);
  } else if (
    (criteria.mood === 'sweet' && outfit.sweetness >= 4) ||
    (criteria.mood === 'cool' && outfit.sweetness <= 3)
  ) {
    moodScore = 21;
  }

  // Social energy range fit (0–25)
  const [minE, maxE] = outfit.energyRange;
  let energyScore = 25;
  if (energy >= minE && energy <= maxE) {
    reasons.push(`社交能量 ${energy}% 落入舒适区 (${minE}–${maxE}%)`);
  } else {
    const dist = energy < minE ? minE - energy : energy - maxE;
    energyScore = Math.max(4, Math.round(25 - dist * 0.45));
    reasons.push(
      energy < minE ? `能量偏低，可减配装饰更松弛` : `高能量日，可加配发饰更出挑`,
    );
  }

  // Optional subtle accessory harmony bonus (-3 to +6)
  let accessoryBonus = 0;
  if (equippedAccessories.length > 0) {
    const totalWarmth = equippedAccessories.reduce((sum, a) => sum + a.warmthBonus, 0);
    if ((criteria.weather === 'snowy' || criteria.weather === 'windy') && totalWarmth > 0) {
      accessoryBonus += 3;
      reasons.push(`叠穿配件提供额外暖意`);
    }
    if (criteria.mood === 'sweet' && equippedAccessories.some((a) => a.sweetBonus >= 2)) {
      accessoryBonus += 3;
      reasons.push(`粉嫩配饰放大心动指数`);
    } else if (equippedAccessories.length >= 2) {
      accessoryBonus += 2;
    }
  }

  const total = Math.max(
    12,
    Math.min(100, weatherScore + moodScore + energyScore + accessoryBonus),
  );

  return {
    outfitId: outfit.id,
    total,
    weatherScore,
    moodScore,
    energyScore,
    accessoryBonus,
    reasons,
  };
}

export function rankOutfitsByGravity(
  outfits: OutfitItem[],
  criteria: WardrobeCriteria,
  equippedAccessories: OrbitAccessory[] = [],
): { outfit: OutfitItem; breakdown: GravityScoreBreakdown }[] {
  return outfits
    .map((outfit) => ({
      outfit,
      breakdown: scoreOutfit(outfit, criteria, equippedAccessories),
    }))
    .sort((a, b) => {
      if (b.breakdown.total !== a.breakdown.total) {
        return b.breakdown.total - a.breakdown.total;
      }
      return a.outfit.number - b.outfit.number;
    });
}

/**
 * Selects an outfit using weighted gravity probabilities across the top matches.
 * Uses optional rng() [0,1) for deterministic testing.
 */
export function pickGravityOutfit(
  outfits: OutfitItem[],
  criteria: WardrobeCriteria,
  equippedAccessories: OrbitAccessory[] = [],
  options?: { excludeId?: string; rng?: () => number },
): { outfit: OutfitItem; breakdown: GravityScoreBreakdown } {
  if (outfits.length === 0) {
    throw new Error('Wardrobe cannot be empty');
  }
  const rng = options?.rng ?? Math.random;
  const ranked = rankOutfitsByGravity(outfits, criteria, equippedAccessories);
  const candidates =
    options?.excludeId && ranked.length > 1
      ? ranked.filter((item) => item.outfit.id !== options.excludeId)
      : ranked;

  // Concentrate pull toward top 5 best-matching outfits using cubic gravity weighting
  const topPool = candidates.slice(0, Math.min(5, candidates.length));
  const weights = topPool.map((item) => Math.pow(item.breakdown.total / 25, 3));
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);

  let threshold = rng() * totalWeight;
  for (let i = 0; i < topPool.length; i += 1) {
    threshold -= weights[i];
    if (threshold <= 0) {
      return topPool[i];
    }
  }
  return topPool[0];
}

export function filterWardrobe(
  outfits: OutfitItem[],
  filters: WardrobeFilters,
  favorites: string[],
): OutfitItem[] {
  const favSet = new Set(favorites);
  const q = filters.query.trim().toLowerCase();

  return outfits.filter((outfit) => {
    if (filters.weather !== 'all' && !outfit.weathers.includes(filters.weather)) {
      return false;
    }
    if (filters.mood !== 'all' && !outfit.moods.includes(filters.mood)) {
      return false;
    }
    if (filters.onlyFavorites && !favSet.has(outfit.id)) {
      return false;
    }
    if (q) {
      const hay = [
        outfit.name,
        outfit.subtitle,
        outfit.category,
        outfit.code,
        outfit.perfumePairing,
        ...outfit.tags,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export interface WardrobeStats {
  totalOutfits: number;
  favoriteCount: number;
  totalLoggedDays: number;
  currentStreak: number;
  mostWornOutfit: { outfit: OutfitItem; count: number } | null;
  wearCounts: Record<string, number>;
  moodDistribution: Record<MoodKey, number>;
  weatherDistribution: Record<WeatherKey, number>;
}

function parseIsoDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function computeWardrobeStats(
  outfits: OutfitItem[],
  diary: DiaryEntry[],
  favorites: string[],
  todayIso?: string,
): WardrobeStats {
  const wearCounts: Record<string, number> = {};
  const moodDistribution: Record<MoodKey, number> = {
    sweet: 0,
    cool: 0,
    happy: 0,
    lazy: 0,
  };
  const weatherDistribution: Record<WeatherKey, number> = {
    sunny: 0,
    cloudy: 0,
    rainy: 0,
    snowy: 0,
    windy: 0,
  };

  const uniqueDates = new Set<string>();
  for (const entry of diary) {
    wearCounts[entry.outfitId] = (wearCounts[entry.outfitId] ?? 0) + 1;
    moodDistribution[entry.mood] = (moodDistribution[entry.mood] ?? 0) + 1;
    weatherDistribution[entry.weather] = (weatherDistribution[entry.weather] ?? 0) + 1;
    uniqueDates.add(entry.date);
  }

  let mostWornOutfit: { outfit: OutfitItem; count: number } | null = null;
  for (const outfit of outfits) {
    const count = wearCounts[outfit.id] ?? 0;
    if (count > 0 && (!mostWornOutfit || count > mostWornOutfit.count)) {
      mostWornOutfit = { outfit, count };
    }
  }

  // Consecutive streak ending at todayIso (or latest logged day if omitted)
  let currentStreak = 0;
  if (uniqueDates.size > 0) {
    const sortedDays = Array.from(uniqueDates).map(parseIsoDay).sort((a, b) => b - a);
    const anchor = todayIso ? parseIsoDay(todayIso) : sortedDays[0];
    const daySet = new Set(sortedDays);
    // Allow streak to stay alive if user hasn't logged today yet but logged yesterday
    let cursor = daySet.has(anchor) ? anchor : daySet.has(anchor - 1) ? anchor - 1 : -1;
    while (cursor !== -1 && daySet.has(cursor)) {
      currentStreak += 1;
      cursor -= 1;
    }
  }

  return {
    totalOutfits: outfits.length,
    favoriteCount: favorites.length,
    totalLoggedDays: uniqueDates.size,
    currentStreak,
    mostWornOutfit,
    wearCounts,
    moodDistribution,
    weatherDistribution,
  };
}

export function validateCustomOutfitDraft(
  draft: CustomOutfitDraft,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.name.trim()) {
    errors.name = '请填写穿搭名称';
  } else if (draft.name.trim().length > 20) {
    errors.name = '名称请控制在20个字以内';
  }
  if (!draft.dressName.trim()) {
    errors.dressName = '请填写主裙装或核心单品';
  }
  if (draft.weathers.length === 0) {
    errors.weathers = '请至少选择一种适用天气';
  }
  if (draft.moods.length === 0) {
    errors.moods = '请至少选择一种心情标签';
  }
  if (draft.energyMin > draft.energyMax) {
    errors.energyMin = '最小能量不能大于最大能量';
  }
  return errors;
}

export function buildOutfitFromDraft(
  draft: CustomOutfitDraft,
  existingCount: number,
  nowTs: number = Date.now(),
): OutfitItem {
  const num = existingCount + 1;
  const code = `C-${String(num).padStart(3, '0')}`;
  return {
    id: `custom-${nowTs}`,
    number: num,
    code,
    name: draft.name.trim(),
    subtitle: draft.subtitle.trim() || `${draft.category} · 自建收藏`,
    image: draft.templateImage || '/assets/outfits/outfit-05.png',
    category: draft.category,
    weathers: draft.weathers,
    moods: draft.moods,
    energyRange: [clampEnergy(draft.energyMin), clampEnergy(draft.energyMax)],
    warmth: Math.max(1, Math.min(5, draft.warmth)),
    sweetness: Math.max(1, Math.min(5, draft.sweetness)),
    colors: [draft.primaryColor, draft.secondaryColor],
    pieces: {
      top: '自选上装搭配',
      bottomOrDress: draft.dressName.trim(),
      shoes: draft.shoes.trim() || '蝴蝶结玛丽珍',
      bag: draft.bag.trim() || '复古心形小包',
      headwear: '同色系丝带发夹',
      socks: '奶白花边短袜',
    },
    fabricNote: 'Muse 私人衣橱自定义记录单品。',
    perfumePairing: draft.perfumePairing.trim() || '玫瑰与白麝香',
    luckyWhisper: draft.luckyWhisper.trim() || '这是你自己定义的引力坐标，怎么穿都对。',
    kittenQuote: '哇，衣柜里又添了新宝贝！本喵替你挂好啦～',
    tags: [draft.category, '私人定制'],
    isCustom: true,
  };
}

export function getTodayIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildReceiptText(
  outfit: OutfitItem,
  criteria: WardrobeCriteria,
  breakdown: GravityScoreBreakdown,
  accessoryNames: string[],
  dateStr: string,
  luckyDare: string,
): string {
  const weather = WEATHER_META[criteria.weather];
  const mood = MOOD_META[criteria.mood];
  const accText = accessoryNames.length > 0 ? accessoryNames.join(' / ') : '极简无加配';

  return [
    '================================',
    '  MUSE · FASHION ORBIT LAB',
    '  引力衣橱穿搭小票  [G-001]',
    '================================',
    `日期：${dateStr}`,
    `编号：${outfit.code} · #${String(outfit.number).padStart(2, '0')}`,
    `今日穿搭：${outfit.name}`,
    `风格副标：${outfit.subtitle}`,
    '--------------------------------',
    `天气：${weather.label} (${weather.tempHint})`,
    `心情：${mood.label}`,
    `社交能量：${clampEnergy(criteria.energy)}%`,
    `引力契合度：${breakdown.total} / 100`,
    '--------------------------------',
    `叠穿配饰：${accText}`,
    `香氛搭配：${outfit.perfumePairing}`,
    `幸运低语：${outfit.luckyWhisper}`,
    `${luckyDare}`,
    '================================',
  ].join('\n');
}

export function resolveEquippedAccessories(
  allAccessories: OrbitAccessory[],
  ids: AccessoryKind[],
): OrbitAccessory[] {
  const set = new Set(ids);
  return allAccessories.filter((a) => set.has(a.id));
}
