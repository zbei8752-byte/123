import { resolveAccessoryImage } from '../data/museAssetManifest';
import type { AccessoryKind, OrbitAccessory, OutfitItem } from '../types/wardrobe';

const SLOT_LAYOUT: Record<
  AccessoryKind,
  { orbitPosition: { left: string; top: string }; bobClass: 'anim-bob-a' | 'anim-bob-b' }
> = {
  pinkCoat: { orbitPosition: { left: '16%', top: '21%' }, bobClass: 'anim-bob-a' },
  heartBag: { orbitPosition: { left: '6%', top: '44%' }, bobClass: 'anim-bob-b' },
  blackBow: { orbitPosition: { left: '14%', top: '65%' }, bobClass: 'anim-bob-a' },
  pinkBow: { orbitPosition: { left: '22%', top: '81%' }, bobClass: 'anim-bob-b' },
  creamBlouse: { orbitPosition: { left: '78%', top: '16%' }, bobClass: 'anim-bob-b' },
  plaidSkirt: { orbitPosition: { left: '89%', top: '36%' }, bobClass: 'anim-bob-a' },
  pinkBeret: { orbitPosition: { left: '88%', top: '59%' }, bobClass: 'anim-bob-b' },
  maryJanes: { orbitPosition: { left: '72%', top: '79%' }, bobClass: 'anim-bob-a' },
};

/**
 * Generates a concise, natural Chinese caption (≤ 5–6 chars) from a detailed garment piece string,
 * preserving the garment noun at the end instead of cutting mid-word.
 */
export function shortenPieceLabel(raw: string, fallback: string): string {
  const cleaned = raw
    .replace(/[（(][^）)]*[）)]/g, '')
    .split(/[+/、·]/)[0]
    .replace(/^(可外搭|可单穿或内搭|同花色|同色系?|双层|经典|防水光面|加厚|修身|宽松|复古|轻薄|柔软|立体|精致|浅口|微压|高腰|小立领|双排扣|蝴蝶结)/g, '')
    .trim();
  if (!cleaned) return fallback;
  if (cleaned.length <= 5) return cleaned;

  // Strip common leading color/fabric prefixes and internal heel modifiers so the core garment noun stays intact
  const stripped = cleaned
    .replace(
      /^(黑白|粉黑|黑灰|深焙|海盐|丁香|草莓牛奶色|奶油|奶白|象牙白|米白|烟粉|浅粉|豆沙粉|暗酒红|酒红|炭黑|黑色?|白色?|米色|焦糖色?|深棕|浅棕|暗色|灰色?|鹅黄|莓果|木耳边|花边|菱格纹|细格纹|毛呢|羊毛|丝绒|天鹅绒|漆皮|皮质|缎面|蕾丝|粗花呢|绒面|毛绒|针织|千鸟格|百褶|高领|低跟|厚底|微跟|长袖|短袖|短款|中长|宽边|细|大)+/,
      '',
    )
    .replace(/(微跟|粗跟|方跟|低跟|平底|厚底|浅口)/g, '');
  if (stripped.length >= 2 && stripped.length <= 6) return stripped;
  if (stripped.length > 6) return stripped.slice(-5);
  return cleaned.slice(-5);
}

/**
 * Builds 8 outfit-specific orbiting accessories matching the currently selected outfit's
 * actual wardrobe pieces, color palette, and optional real PNG overrides from museAssetManifest.
 */
export function getOutfitOrbitAccessories(
  outfit: OutfitItem,
  uploadedAccessoryImages: Record<string, Partial<Record<AccessoryKind, string>>> = {},
): OrbitAccessory[] {
  if (outfit.customOrbitAccessories && outfit.customOrbitAccessories.length > 0) {
    return outfit.customOrbitAccessories.map((acc) => ({
      ...acc,
      image: acc.image ?? resolveAccessoryImage(outfit.id, acc.id, uploadedAccessoryImages),
    }));
  }

  const c0 = outfit.colors[0] ?? '#d78ea0';
  const c1 = outfit.colors[1] ?? '#2a1d21';
  const c2 = outfit.colors[2] ?? '#f4e6dc';

  const outerLabel = outfit.pieces.outer ?? `同系外搭 · ${outfit.category}`;
  const skirtOrDressShort = shortenPieceLabel(outfit.pieces.bottomOrDress, '配套裙摆');
  const socksLabel = outfit.pieces.socks;

  const accessories: OrbitAccessory[] = [
    {
      id: 'pinkCoat',
      name: outerLabel,
      shortName: outfit.pieces.outer ? shortenPieceLabel(outfit.pieces.outer, '配套外搭') : '同系外套',
      category: '外套',
      note: outfit.pieces.outer
        ? `套装原配外搭，保暖度 ${outfit.warmth}/5`
        : `推荐为「${outfit.name}」叠加同色系外套`,
      sweetBonus: outfit.sweetness >= 4 ? 1 : 0,
      warmthBonus: 2,
      energyShift: 0,
      ...SLOT_LAYOUT.pinkCoat,
      variants: [
        { label: '主色', hex: c0 },
        { label: '浅配', hex: c2 },
        { label: '深配', hex: c1 },
      ],
      image: resolveAccessoryImage(outfit.id, 'pinkCoat', uploadedAccessoryImages),
    },
    {
      id: 'heartBag',
      name: outfit.pieces.bag,
      shortName: shortenPieceLabel(outfit.pieces.bag, '配套包袋'),
      category: '包袋',
      note: `搭配「${outfit.name}」的原配包袋`,
      sweetBonus: 1,
      warmthBonus: 0,
      energyShift: 5,
      ...SLOT_LAYOUT.heartBag,
      variants: [
        { label: '原配', hex: c1 },
        { label: '撞色', hex: c0 },
        { label: '柔光', hex: c2 },
      ],
      image: resolveAccessoryImage(outfit.id, 'heartBag', uploadedAccessoryImages),
    },
    {
      id: 'blackBow',
      name: `${outfit.category}深色丝绒结`,
      shortName: '主色丝结',
      category: '发饰',
      note: `与「${outfit.name}」暗色层次呼应的发饰`,
      sweetBonus: 1,
      warmthBonus: 0,
      energyShift: -4,
      ...SLOT_LAYOUT.blackBow,
      variants: [
        { label: '深色', hex: c1 },
        { label: '主色', hex: c0 },
        { label: '炭黑', hex: '#22171b' },
      ],
      image: resolveAccessoryImage(outfit.id, 'blackBow', uploadedAccessoryImages),
    },
    {
      id: 'pinkBow',
      name: `${outfit.pieces.socks} / 配套缎结`,
      shortName: shortenPieceLabel(socksLabel, '配套袜结'),
      category: '发饰',
      note: `点亮这套穿搭的柔和点缀（配：${socksLabel}）`,
      sweetBonus: outfit.sweetness >= 4 ? 2 : 1,
      warmthBonus: 0,
      energyShift: 6,
      ...SLOT_LAYOUT.pinkBow,
      variants: [
        { label: '点睛', hex: c2 },
        { label: '主色', hex: c0 },
        { label: '奶白', hex: '#f4e4dc' },
      ],
      image: resolveAccessoryImage(outfit.id, 'pinkBow', uploadedAccessoryImages),
    },
    {
      id: 'creamBlouse',
      name: outfit.pieces.top,
      shortName: shortenPieceLabel(outfit.pieces.top, '配套上装'),
      category: '上装',
      note: `套装内搭/上衣：${outfit.pieces.top}`,
      sweetBonus: 1,
      warmthBonus: 1,
      energyShift: 0,
      ...SLOT_LAYOUT.creamBlouse,
      variants: [
        { label: '原色', hex: c2 },
        { label: '奶油', hex: '#f8efe2' },
        { label: '主色', hex: c0 },
      ],
      image: resolveAccessoryImage(outfit.id, 'creamBlouse', uploadedAccessoryImages),
    },
    {
      id: 'plaidSkirt',
      name: outfit.pieces.bottomOrDress,
      shortName: skirtOrDressShort,
      category: '下装',
      note: `套装核心下装/裙摆：${outfit.pieces.bottomOrDress}`,
      sweetBonus: 0,
      warmthBonus: 1,
      energyShift: 4,
      ...SLOT_LAYOUT.plaidSkirt,
      variants: [
        { label: '原版', hex: c0 },
        { label: '深调', hex: c1 },
        { label: '浅调', hex: c2 },
      ],
      image: resolveAccessoryImage(outfit.id, 'plaidSkirt', uploadedAccessoryImages),
    },
    {
      id: 'pinkBeret',
      name: outfit.pieces.headwear,
      shortName: shortenPieceLabel(outfit.pieces.headwear, '配套头饰'),
      category: '帽饰',
      note: `套装头饰灵感：${outfit.pieces.headwear}`,
      sweetBonus: outfit.sweetness >= 4 ? 2 : 1,
      warmthBonus: 1,
      energyShift: 5,
      ...SLOT_LAYOUT.pinkBeret,
      variants: [
        { label: '主题', hex: c0 },
        { label: '奶调', hex: c2 },
        { label: '暗调', hex: c1 },
      ],
      image: resolveAccessoryImage(outfit.id, 'pinkBeret', uploadedAccessoryImages),
    },
    {
      id: 'maryJanes',
      name: outfit.pieces.shoes,
      shortName: shortenPieceLabel(outfit.pieces.shoes, '配套鞋履'),
      category: '鞋履',
      note: `套装原配鞋款：${outfit.pieces.shoes}`,
      sweetBonus: 1,
      warmthBonus: 0,
      energyShift: 4,
      ...SLOT_LAYOUT.maryJanes,
      variants: [
        { label: '原配', hex: c1 },
        { label: '主色', hex: c0 },
        { label: '复古棕', hex: '#7a5248' },
      ],
      image: resolveAccessoryImage(outfit.id, 'maryJanes', uploadedAccessoryImages),
    },
  ];

  return accessories;
}

/**
 * Default equipped accessory slots per outfit when visiting it for the first time.
 */
export function getDefaultEquippedForOutfit(outfit: OutfitItem): AccessoryKind[] {
  const base: AccessoryKind[] = ['heartBag', 'pinkBeret', 'maryJanes'];
  if (outfit.pieces.outer || outfit.warmth >= 4) {
    return ['pinkCoat', 'heartBag', 'pinkBeret'];
  }
  if (outfit.sweetness >= 4) {
    return ['heartBag', 'pinkBow', 'pinkBeret'];
  }
  return base;
}
