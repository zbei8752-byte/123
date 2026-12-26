import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_ORBIT_ACCESSORIES } from '../data/wardrobeData';
import type { DiaryEntry, OutfitItem } from '../types/wardrobe';
import {
  buildOutfitFromDraft,
  buildReceiptText,
  computeWardrobeStats,
  filterWardrobe,
  pickGravityOutfit,
  rankOutfitsByGravity,
  scoreOutfit,
  validateCustomOutfitDraft,
} from './gravityEngine';

const FIXTURE_CATALOG: OutfitItem[] = [
  {
    id: 'outfit-03',
    number: 3,
    code: 'G-003',
    name: '黑曜石蕾丝领天鹅绒裙',
    subtitle: '古董娃娃领',
    image: '/assets/outfits/outfit-03.png',
    category: '连衣裙',
    weathers: ['cloudy', 'rainy', 'snowy'],
    moods: ['cool', 'sweet'],
    energyRange: [35, 80],
    warmth: 4,
    sweetness: 4,
    colors: ['#242022', '#efe1c9', '#c47b8c'],
    pieces: {
      top: '绣花宽大蕾丝领',
      bottomOrDress: '炭黑丝绒微喇长袖裙',
      shoes: '双搭扣厚底漆皮鞋',
      bag: '珍珠链条黑绒小手包',
      headwear: '干燥玫瑰丝带蝴蝶结',
      socks: '薄雾黑半透短袜',
    },
    fabricNote: '密织丝绒',
    perfumePairing: '无花果与冷杉玫瑰',
    luckyWhisper: '雨天显贵',
    kittenQuote: '冷艳小甜心',
    tags: ['雨天首选'],
  },
  {
    id: 'outfit-04',
    number: 4,
    code: 'G-004',
    name: '草莓奶霜三层蛋糕吊带裙',
    subtitle: '芭蕾粉蕾丝',
    image: '/assets/outfits/outfit-04.png',
    category: '连衣裙',
    weathers: ['sunny'],
    moods: ['sweet', 'happy'],
    energyRange: [55, 95],
    warmth: 1,
    sweetness: 5,
    colors: ['#f2c2cf', '#fff6f0', '#b85b74'],
    pieces: {
      top: '白蕾丝泡泡袖短打',
      bottomOrDress: '浅粉奶油层叠蛋糕吊带裙',
      shoes: '奶白蝴蝶结浅口玛丽珍',
      bag: '草莓牛奶色褶皱腋下包',
      headwear: '丝带大发夹',
      socks: '荷叶边白短袜',
    },
    fabricNote: '棉质蕾丝',
    perfumePairing: '草莓奶泡',
    luckyWhisper: '转圈好看',
    kittenQuote: '草莓蛋糕',
    tags: ['晴天'],
  },
  {
    id: 'outfit-05',
    number: 5,
    code: 'G-005',
    name: '烟粉束腰系带背带裙',
    subtitle: '招牌主视觉',
    image: '/assets/outfits/outfit-05.png',
    category: '套装',
    weathers: ['sunny', 'cloudy'],
    moods: ['sweet'],
    energyRange: [50, 95],
    warmth: 2,
    sweetness: 5,
    colors: ['#e58ea4', '#261d20', '#f7ece0'],
    pieces: {
      top: '奶油彼得潘领泡袖衬衫',
      bottomOrDress: '烟粉高腰百褶背带裙',
      shoes: '黑色漆皮蝴蝶结玛丽珍',
      bag: '心形金扣黑色手提包',
      headwear: '烟粉缎面大蝴蝶结发箍',
      socks: '双层木耳边白短袜',
    },
    fabricNote: '垂感斜纹',
    perfumePairing: '荔枝玫瑰',
    luckyWhisper: '经典主视觉',
    kittenQuote: '招牌粉裙',
    tags: ['招牌'],
  },
  {
    id: 'outfit-13',
    number: 13,
    code: 'G-013',
    name: '烟粉系带蝴蝶结风衣',
    subtitle: '防风温柔风衣',
    image: '/assets/outfits/outfit-13.png',
    category: '外套叠穿',
    weathers: ['windy', 'rainy', 'cloudy'],
    moods: ['happy', 'cool'],
    energyRange: [40, 85],
    warmth: 3,
    sweetness: 3,
    colors: ['#d78ea0', '#f5e8dc', '#4a353b'],
    pieces: {
      outer: '烟粉蝴蝶结长款风衣',
      top: '奶白高领针织',
      bottomOrDress: '同色百褶半身裙',
      shoes: '深棕短靴',
      bag: '邮差托特包',
      headwear: '贝雷帽',
      socks: '浅灰短袜',
    },
    fabricNote: '防风斜纹',
    perfumePairing: '白桃乌龙',
    luckyWhisper: '风衣飘逸',
    kittenQuote: '起风了',
    tags: ['风衣'],
  },
  {
    id: 'outfit-15',
    number: 15,
    code: 'G-015',
    name: '丁香粉毛领冬日斗篷',
    subtitle: '温暖毛绒斗篷',
    image: '/assets/outfits/outfit-15.png',
    category: '外套叠穿',
    weathers: ['snowy', 'windy'],
    moods: ['lazy', 'sweet'],
    energyRange: [15, 55],
    warmth: 5,
    sweetness: 4,
    colors: ['#c9b2d9', '#f7f1f9', '#5a4369'],
    pieces: {
      outer: '丁香粉毛领厚斗篷',
      top: '软糯羊毛打底',
      bottomOrDress: '加厚呢子半裙',
      shoes: '雪地短靴',
      bag: '毛绒云朵包',
      headwear: '毛线贝雷帽',
      socks: '羊绒厚袜',
    },
    fabricNote: '羊毛混纺',
    perfumePairing: '香草杏仁',
    luckyWhisper: '温暖一整天',
    kittenQuote: '好暖和',
    tags: ['雪天'],
  },
];

test('scoreOutfit gives higher score to matching weather, mood and energy', () => {
  const cakeDress = FIXTURE_CATALOG.find((o) => o.id === 'outfit-04')!;
  const winterCape = FIXTURE_CATALOG.find((o) => o.id === 'outfit-15')!;

  const sunnySweet = scoreOutfit(cakeDress, { weather: 'sunny', mood: 'sweet', energy: 85 });
  const snowySweet = scoreOutfit(winterCape, { weather: 'sunny', mood: 'sweet', energy: 85 });

  assert.ok(sunnySweet.total > snowySweet.total, `Expected ${sunnySweet.total} > ${snowySweet.total}`);
  assert.equal(sunnySweet.weatherScore, 40);
  assert.equal(sunnySweet.moodScore, 35);
});

test('pickGravityOutfit respects excludeId and deterministic rng', () => {
  const result = pickGravityOutfit(
    FIXTURE_CATALOG,
    { weather: 'rainy', mood: 'cool', energy: 45 },
    [DEFAULT_ORBIT_ACCESSORIES[0]],
    { excludeId: 'outfit-03', rng: () => 0.01 },
  );
  assert.notEqual(result.outfit.id, 'outfit-03');
  assert.ok(result.breakdown.total >= 50);
});

test('rankOutfitsByGravity sorts descending by score', () => {
  const ranked = rankOutfitsByGravity(FIXTURE_CATALOG, {
    weather: 'snowy',
    mood: 'lazy',
    energy: 25,
  });
  assert.equal(ranked.length, FIXTURE_CATALOG.length);
  for (let i = 1; i < ranked.length; i += 1) {
    assert.ok(ranked[i - 1].breakdown.total >= ranked[i].breakdown.total);
  }
  assert.equal(ranked[0].outfit.id, 'outfit-15');
});

test('filterWardrobe narrows by weather, favorites, and search query', () => {
  const onlyRainy = filterWardrobe(
    FIXTURE_CATALOG,
    { weather: 'rainy', mood: 'all', onlyFavorites: false, query: '' },
    [],
  );
  assert.ok(onlyRainy.length > 0);
  assert.ok(onlyRainy.every((o) => o.weathers.includes('rainy')));

  const favSearch = filterWardrobe(
    FIXTURE_CATALOG,
    { weather: 'all', mood: 'all', onlyFavorites: true, query: '风衣' },
    ['outfit-13', 'outfit-05'],
  );
  assert.deepEqual(
    favSearch.map((o) => o.id),
    ['outfit-13'],
  );
});

test('computeWardrobeStats calculates consecutive streak and most worn outfit', () => {
  const diary: DiaryEntry[] = [
    {
      date: '2026-12-26',
      outfitId: 'outfit-05',
      weather: 'sunny',
      mood: 'sweet',
      energy: 80,
      accessoryIds: ['pinkBeret'],
      note: '开心的一天',
      sticker: '🎀',
      createdAt: 3,
    },
    {
      date: '2026-12-25',
      outfitId: 'outfit-05',
      weather: 'snowy',
      mood: 'sweet',
      energy: 65,
      accessoryIds: [],
      note: '圣诞约会',
      sticker: '🍓',
      createdAt: 2,
    },
    {
      date: '2026-12-24',
      outfitId: 'outfit-15',
      weather: 'snowy',
      mood: 'lazy',
      energy: 40,
      accessoryIds: [],
      note: '平安夜',
      sticker: '☕',
      createdAt: 1,
    },
  ];

  const stats = computeWardrobeStats(FIXTURE_CATALOG, diary, ['outfit-05', 'outfit-13'], '2026-12-26');
  assert.equal(stats.totalLoggedDays, 3);
  assert.equal(stats.currentStreak, 3);
  assert.equal(stats.favoriteCount, 2);
  assert.equal(stats.mostWornOutfit?.outfit.id, 'outfit-05');
  assert.equal(stats.mostWornOutfit?.count, 2);
});

test('validateCustomOutfitDraft catches empty fields and invalid energy range', () => {
  const invalidErrors = validateCustomOutfitDraft({
    name: '',
    subtitle: '',
    category: '连衣裙',
    weathers: [],
    moods: [],
    energyMin: 80,
    energyMax: 20,
    warmth: 3,
    sweetness: 4,
    primaryColor: '#e58ca3',
    secondaryColor: '#23181c',
    dressName: '',
    shoes: '',
    bag: '',
    perfumePairing: '',
    luckyWhisper: '',
    templateImage: '/assets/outfits/outfit-05.png',
  });

  assert.ok(invalidErrors.name);
  assert.ok(invalidErrors.dressName);
  assert.ok(invalidErrors.weathers);
  assert.ok(invalidErrors.moods);
  assert.ok(invalidErrors.energyMin);

  const built = buildOutfitFromDraft(
    {
      name: '玫瑰丝绒下午茶裙',
      subtitle: '自制新款',
      category: '茶歇裙',
      weathers: ['sunny'],
      moods: ['sweet'],
      energyMin: 40,
      energyMax: 80,
      warmth: 3,
      sweetness: 5,
      primaryColor: '#d97290',
      secondaryColor: '#f4e8dc',
      dressName: '玫瑰丝绒裙',
      shoes: '玛丽珍',
      bag: '爱心包',
      perfumePairing: '白桃乌龙',
      luckyWhisper: '好运靠近中',
      templateImage: '/assets/outfits/outfit-05.png',
    },
    16,
    123456,
  );
  assert.equal(built.number, 17);
  assert.equal(built.code, 'C-017');
  assert.equal(built.isCustom, true);
});

test('buildReceiptText formats complete ticket copy', () => {
  const outfit = FIXTURE_CATALOG[2];
  const criteria = { weather: 'sunny' as const, mood: 'sweet' as const, energy: 72 };
  const breakdown = scoreOutfit(outfit, criteria);
  const text = buildReceiptText(outfit, criteria, breakdown, ['贝雷帽'], '2026-12-26', '今日小签：带蝴蝶结出门。');
  assert.match(text, /MUSE · FASHION ORBIT LAB/);
  assert.match(text, /烟粉束腰系带背带裙/);
  assert.match(text, /贝雷帽/);
  assert.match(text, /2026-12-26/);
});
