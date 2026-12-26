import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveWornPortrait } from '../data/museAssetManifest';
import type { OutfitItem } from '../types/wardrobe';
import {
  getDefaultEquippedForOutfit,
  getOutfitOrbitAccessories,
  shortenPieceLabel,
} from './outfitAccessories';

const FIXTURE_OUTFITS: OutfitItem[] = [
  {
    id: 'outfit-01',
    number: 1,
    code: 'G-001',
    name: '酒红格纹蝴蝶结背带裙',
    subtitle: '英伦复古苏格兰格',
    image: '/assets/outfits/outfit-01.png',
    category: '学院风',
    weathers: ['cloudy', 'windy'],
    moods: ['happy', 'cool'],
    energyRange: [45, 85],
    warmth: 3,
    sweetness: 4,
    colors: ['#6b2434', '#231c1e', '#c97b8f'],
    pieces: {
      top: '奶油立领微泡袖衬衣',
      bottomOrDress: '酒红黑格毛呢背带连衣裙',
      shoes: '黑色漆皮蝴蝶结玛丽珍',
      bag: '金扣心形小方包',
      headwear: '黑色宽边丝绒发箍',
      socks: '深酒红罗纹中筒袜',
    },
    fabricNote: '斜纹毛呢',
    perfumePairing: '红茶与黑醋栗',
    luckyWhisper: '半扎发更出片',
    kittenQuote: '像浆果派！',
    tags: ['复古格纹'],
  },
  {
    id: 'outfit-04',
    number: 4,
    code: 'G-004',
    name: '草莓奶霜三层蛋糕吊带裙',
    subtitle: '芭蕾粉奶油蕾丝',
    image: '/assets/outfits/outfit-04.png',
    category: '连衣裙',
    weathers: ['sunny'],
    moods: ['sweet', 'happy'],
    energyRange: [50, 95],
    warmth: 1,
    sweetness: 5,
    colors: ['#f2c2cf', '#fff6f0', '#b85b74'],
    pieces: {
      top: '白蕾丝泡泡袖短打',
      bottomOrDress: '浅粉奶油层叠蛋糕吊带裙',
      shoes: '奶白蝴蝶结浅口玛丽珍',
      bag: '草莓牛奶色褶皱腋下包',
      headwear: '同色系丝带大发夹',
      socks: '蕾丝荷叶边白短袜',
    },
    fabricNote: '棉质蕾丝',
    perfumePairing: '草莓奶泡',
    luckyWhisper: '转圈最好看',
    kittenQuote: '草莓蛋糕！',
    tags: ['甜妹'],
  },
  {
    id: 'outfit-05',
    number: 5,
    code: 'G-005',
    name: '烟粉束腰系带背带裙',
    subtitle: '招牌主视觉套装',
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
      shoes: '黑色漆皮蝴蝶结粗跟玛丽珍',
      bag: '心形金扣黑色手提包',
      headwear: '烟粉缎面大蝴蝶结发箍',
      socks: '双层木耳边白短袜',
    },
    fabricNote: '垂感斜纹',
    perfumePairing: '荔枝玫瑰',
    luckyWhisper: '经典主视觉',
    kittenQuote: '招牌裙！',
    tags: ['招牌'],
  },
  {
    id: 'outfit-10',
    number: 10,
    code: 'G-010',
    name: '黑白千鸟格斗篷套装',
    subtitle: '法式复古千鸟格',
    image: '/assets/outfits/outfit-10.png',
    category: '外套叠穿',
    weathers: ['windy', 'cloudy'],
    moods: ['cool'],
    energyRange: [30, 75],
    warmth: 4,
    sweetness: 2,
    colors: ['#302d2f', '#e8e2de', '#7c3244'],
    pieces: {
      outer: '双层千鸟格毛呢小斗篷',
      top: '黑色高领羊绒薄打底',
      bottomOrDress: '同花色千鸟格高腰百褶裙',
      shoes: '黑色切尔西微跟短靴',
      bag: '暗酒红复古手风琴包',
      headwear: '奶油羊毛贝雷帽',
      socks: '加厚黑色微压连裤袜',
    },
    fabricNote: '千鸟格毛呢',
    perfumePairing: '雪松纸墨',
    luckyWhisper: '酷飒优雅',
    kittenQuote: '很有范儿！',
    tags: ['千鸟格'],
  },
];

test('getOutfitOrbitAccessories generates 8 distinct color-matched items per outfit', () => {
  for (const outfit of FIXTURE_OUTFITS) {
    const items = getOutfitOrbitAccessories(outfit);
    assert.equal(items.length, 8, `Expected 8 orbiting items for ${outfit.id}`);
    const ids = new Set(items.map((i) => i.id));
    assert.equal(ids.size, 8);
    assert.ok(items.every((i) => i.shortName.length > 0 && i.name.length > 0));
  }
});

test('orbiting accessories change when switching between outfits', () => {
  const g001 = FIXTURE_OUTFITS[0];
  const g004 = FIXTURE_OUTFITS[1];
  const g010 = FIXTURE_OUTFITS[3];

  const a1 = getOutfitOrbitAccessories(g001);
  const a4 = getOutfitOrbitAccessories(g004);
  const a10 = getOutfitOrbitAccessories(g010);

  assert.notEqual(
    a1.find((x) => x.id === 'pinkCoat')?.variants[0].hex,
    a10.find((x) => x.id === 'pinkCoat')?.variants[0].hex,
  );
  assert.notEqual(
    a10.find((x) => x.id === 'heartBag')?.name,
    a4.find((x) => x.id === 'heartBag')?.name,
  );
  assert.match(a10.find((x) => x.id === 'pinkCoat')!.name, /千鸟格/);
  assert.match(a10.find((x) => x.id === 'maryJanes')!.name, /切尔西/);
});

test('resolveWornPortrait honors uploaded image, then manifest, then safe default', () => {
  const g005 = FIXTURE_OUTFITS[2];
  const g010 = FIXTURE_OUTFITS[3];

  const res5 = resolveWornPortrait(g005);
  assert.equal(res5.hasDedicatedImage, true);
  assert.equal(res5.source, 'manifest');
  assert.equal(res5.src, '/assets/muse-hero.png');

  const res10Default = resolveWornPortrait(g010);
  assert.equal(res10Default.hasDedicatedImage, false);
  assert.equal(res10Default.source, 'default');
  assert.equal(res10Default.expectedFilename, '/assets/worn/worn-10.png');

  const fakeDataUrl = 'data:image/png;base64,abc123';
  const res10Uploaded = resolveWornPortrait(g010, { 'outfit-10': fakeDataUrl });
  assert.equal(res10Uploaded.hasDedicatedImage, true);
  assert.equal(res10Uploaded.source, 'uploaded');
  assert.equal(res10Uploaded.src, fakeDataUrl);
});

test('getDefaultEquippedForOutfit adapts to outerwear and sweetness', () => {
  const winterCape = FIXTURE_OUTFITS[3];
  const cakeDress = FIXTURE_OUTFITS[1];
  assert.ok(getDefaultEquippedForOutfit(winterCape).includes('pinkCoat'));
  assert.ok(getDefaultEquippedForOutfit(cakeDress).includes('pinkBow'));
});

test('shortenPieceLabel trims verbose descriptors cleanly', () => {
  assert.equal(shortenPieceLabel('黑色切尔西微跟短靴', '鞋履'), '切尔西短靴');
  assert.equal(shortenPieceLabel('奶油羊毛贝雷帽', '帽饰'), '贝雷帽');
  assert.equal(shortenPieceLabel('草莓牛奶色褶皱腋下包', '包袋'), '褶皱腋下包');
  assert.equal(shortenPieceLabel('', '兜底'), '兜底');
});
