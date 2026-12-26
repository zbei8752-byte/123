import type { AccessoryKind, OutfitItem } from '../types/wardrobe';

/**
 * ╔══════════════════════════════════════════════════════════════════════╗
 * ║  MUSE 专属图片替换清单（给 Muse 生图后填这里，最方便！）                ║
 * ╚══════════════════════════════════════════════════════════════════════╝
 *
 * 1) 【中央人物上身效果立绘】
 *    - 把生好的透明背景 PNG 放到：public/assets/worn/
 *    - 建议命名：worn-01.png ~ worn-16.png（竖图 3:4，纯透明底最佳）
 *    - 然后在下面 WORN_PORTRAIT_MANIFEST 里取消对应行的注释即可生效！
 *    - 未填路径的套装会自动保持默认立绘（不会报错、不会裂图）。
 *
 * 2) 【环绕在轨道周围的 8 件配饰实拍/手绘 PNG】（可选）
 *    - 把透明底 PNG 放到：public/assets/accessories/outfit-XX/
 *    - 在下面 ACCESSORY_IMAGE_MANIFEST 填好对应槽位的路径即可覆盖默认矢量图标！
 *    - 可用槽位键名：
 *      pinkCoat(外套) | creamBlouse(上装) | plaidSkirt(下装/裙) | pinkBeret(帽饰/发饰)
 *      heartBag(包袋) | blackBow(暗色丝结) | pinkBow(亮色丝结) | maryJanes(鞋履)
 */

export const WORN_PORTRAIT_MANIFEST: Partial<Record<string, string>> = {
  // 'outfit-01': '/assets/worn/worn-01.png', // 酒红格纹蝴蝶结背带裙
  // 'outfit-02': '/assets/worn/worn-02.png', // 奶油金扣风琴褶衬衣裙
  // 'outfit-03': '/assets/worn/worn-03.png', // 黑曜石蕾丝领天鹅绒裙
  // 'outfit-04': '/assets/worn/worn-04.png', // 草莓奶霜三层蛋糕吊带裙
  'outfit-05': '/assets/muse-hero.png',       // 烟粉束腰系带背带裙（招牌默认已就位）
  // 'outfit-06': '/assets/worn/worn-06.png', // 莓果紫罗兰层叠纱裙
  // 'outfit-07': '/assets/worn/worn-07.png', // 千金粗花呢粉格套装
  // 'outfit-08': '/assets/worn/worn-08.png', // 午夜黑绒粉结泡泡袖裙
  // 'outfit-09': '/assets/worn/worn-09.png', // 奶油蕾丝爱心围裙裙
  // 'outfit-10': '/assets/worn/worn-10.png', // 黑白千鸟格斗篷套装
  // 'outfit-11': '/assets/worn/worn-11.png', // 浓缩可可学院西装裙
  // 'outfit-12': '/assets/worn/worn-12.png', // 黄油丝绸珍珠茶歇裙
  // 'outfit-13': '/assets/worn/worn-13.png', // 烟粉系带蝴蝶结风衣
  // 'outfit-14': '/assets/worn/worn-14.png', // 奶白麻花开衫格纹长裙
  // 'outfit-15': '/assets/worn/worn-15.png', // 丁香粉毛领冬日斗篷
  // 'outfit-16': '/assets/worn/worn-16.png', // 海盐奶油水手领学院装
};

export const ACCESSORY_IMAGE_MANIFEST: Partial<
  Record<string, Partial<Record<AccessoryKind, string>>>
> = {
  // 示例：Muse 为第 10 套生成了千鸟格配件透明图后，取消下面注释即可：
  // 'outfit-10': {
  //   pinkCoat: '/assets/accessories/outfit-10/cape.png',
  //   pinkBeret: '/assets/accessories/outfit-10/beret.png',
  //   heartBag: '/assets/accessories/outfit-10/bag.png',
  //   maryJanes: '/assets/accessories/outfit-10/boots.png',
  // },
};

export const DEFAULT_HERO_PORTRAIT = '/assets/muse-hero.png';

export interface ResolvedWornPortrait {
  src: string;
  hasDedicatedImage: boolean;
  source: 'uploaded' | 'manifest' | 'default';
  expectedFilename: string;
}

/**
 * Resolves the center Muse worn portrait for a given outfit without emitting 404 requests.
 * Priority: user/Muse uploaded preview (localStorage) -> outfit.wornImage -> manifest -> default hero.
 */
export function resolveWornPortrait(
  outfit: OutfitItem,
  uploadedWornImages: Record<string, string> = {},
): ResolvedWornPortrait {
  const padded = String(outfit.number).padStart(2, '0');
  const expectedFilename = `/assets/worn/worn-${padded}.png`;

  const uploaded = uploadedWornImages[outfit.id];
  if (uploaded) {
    return {
      src: uploaded,
      hasDedicatedImage: true,
      source: 'uploaded',
      expectedFilename,
    };
  }

  const fromManifest = outfit.wornImage || WORN_PORTRAIT_MANIFEST[outfit.id];
  if (fromManifest) {
    return {
      src: fromManifest,
      hasDedicatedImage: true,
      source: 'manifest',
      expectedFilename,
    };
  }

  return {
    src: DEFAULT_HERO_PORTRAIT,
    hasDedicatedImage: false,
    source: 'default',
    expectedFilename,
  };
}

export function resolveAccessoryImage(
  outfitId: string,
  kind: AccessoryKind,
  uploadedAccessoryImages: Record<string, Partial<Record<AccessoryKind, string>>> = {},
): string | undefined {
  return (
    uploadedAccessoryImages[outfitId]?.[kind] ||
    ACCESSORY_IMAGE_MANIFEST[outfitId]?.[kind]
  );
}
