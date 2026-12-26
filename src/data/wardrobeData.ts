import type {
  MoodKey,
  OrbitAccessory,
  OutfitItem,
  WeatherKey,
} from '../types/wardrobe';

export const WEATHER_META: Record<
  WeatherKey,
  { label: string; short: string; tempHint: string; angleDeg: number; desc: string }
> = {
  sunny: { label: '晴朗微甜', short: '晴天', tempHint: '19–25°C', angleDeg: 0, desc: '适合薄纱蕾丝与明亮珠光' },
  windy: { label: '微风扬裙', short: '有风', tempHint: '14–19°C', angleDeg: 72, desc: '叠穿风衣、斗篷或格纹外套' },
  snowy: { label: '落雪软绒', short: '雪天', tempHint: '-2–5°C', angleDeg: 144, desc: '毛领斗篷与针织长开衫登场' },
  rainy: { label: '细雨玻璃', short: '雨天', tempHint: '10–16°C', angleDeg: 216, desc: '深色天鹅绒与系带风衣更耐看' },
  cloudy: { label: '多云柔光', short: '多云', tempHint: '15–21°C', angleDeg: 288, desc: '胶片感奶油粉与温柔学院主场' },
};

export const WEATHER_ORDER: WeatherKey[] = ['sunny', 'windy', 'snowy', 'rainy', 'cloudy'];

export const MOOD_META: Record<
  MoodKey,
  { label: string; short: string; angleDeg: number; hint: string; tagline: string }
> = {
  sweet: { label: '心动冒泡', short: '心动', angleDeg: 0, hint: '想被蝴蝶结包裹', tagline: '今天适合当一封折了角的粉色情书' },
  cool: { label: '酷飒微甜', short: '酷飒', angleDeg: 90, hint: '黑丝绒带点锋芒', tagline: '甜妹也要有踩着厚底鞋路过世界的底气' },
  happy: { label: '元气满分', short: '开心', angleDeg: 180, hint: '想在晴天转个圈', tagline: '裙摆弧度已经调到最轻盈的一档' },
  lazy: { label: '慵懒软绵', short: '慵懒', angleDeg: 270, hint: '窝在书店喝拿铁', tagline: '不用费力讨好镜头，舒服就是高级感' },
};

export const MOOD_ORDER: MoodKey[] = ['sweet', 'cool', 'happy', 'lazy'];

/**
 * Intentionally emptied so Muse can curate and add her own generated outfits
 * via the bottom "+ 添加新衣服" button (or by appending items right here in code).
 */
export const OUTFIT_CATALOG: OutfitItem[] = [];

export const DEFAULT_ORBIT_ACCESSORIES: OrbitAccessory[] = [
  {
    id: 'pinkCoat',
    name: '待添加外套槽',
    shortName: '外套槽',
    category: '外套',
    note: '添加新衣服后将自动同步为该套的外搭单品',
    sweetBonus: 1,
    warmthBonus: 2,
    energyShift: 0,
    orbitPosition: { left: '16%', top: '21%' },
    bobClass: 'anim-bob-a',
    variants: [{ label: '珠光', hex: '#f1c2d3' }],
  },
  {
    id: 'heartBag',
    name: '待添加包袋槽',
    shortName: '包袋槽',
    category: '包袋',
    note: '添加新衣服后将自动同步为该套的包袋',
    sweetBonus: 1,
    warmthBonus: 0,
    energyShift: 5,
    orbitPosition: { left: '6%', top: '44%' },
    bobClass: 'anim-bob-b',
    variants: [{ label: '玫雾', hex: '#b689a3' }],
  },
  {
    id: 'blackBow',
    name: '待添加发饰槽',
    shortName: '发饰槽',
    category: '发饰',
    note: '添加新衣服后将自动同步色系呼应的蝴蝶结',
    sweetBonus: 1,
    warmthBonus: 0,
    energyShift: -4,
    orbitPosition: { left: '14%', top: '65%' },
    bobClass: 'anim-bob-a',
    variants: [{ label: '曜石', hex: '#4a3548' }],
  },
  {
    id: 'pinkBow',
    name: '待添加袜饰槽',
    shortName: '袜饰槽',
    category: '发饰',
    note: '添加新衣服后将自动同步为该套的袜饰与缎结',
    sweetBonus: 2,
    warmthBonus: 0,
    energyShift: 6,
    orbitPosition: { left: '22%', top: '81%' },
    bobClass: 'anim-bob-b',
    variants: [{ label: '樱雾', hex: '#f5ccd9' }],
  },
  {
    id: 'creamBlouse',
    name: '待添加上装槽',
    shortName: '上装槽',
    category: '上装',
    note: '添加新衣服后将自动同步为该套的内搭上装',
    sweetBonus: 1,
    warmthBonus: 1,
    energyShift: 0,
    orbitPosition: { left: '78%', top: '16%' },
    bobClass: 'anim-bob-b',
    variants: [{ label: '奶油', hex: '#fbf2ef' }],
  },
  {
    id: 'plaidSkirt',
    name: '待添加裙装槽',
    shortName: '裙装槽',
    category: '下装',
    note: '添加新衣服后将自动同步为该套的下装/裙摆',
    sweetBonus: 0,
    warmthBonus: 1,
    energyShift: 5,
    orbitPosition: { left: '89%', top: '36%' },
    bobClass: 'anim-bob-a',
    variants: [{ label: '丁香', hex: '#c8b4dc' }],
  },
  {
    id: 'pinkBeret',
    name: '待添加头饰槽',
    shortName: '头饰槽',
    category: '帽饰',
    note: '添加新衣服后将自动同步为该套的帽饰/头饰',
    sweetBonus: 2,
    warmthBonus: 1,
    energyShift: 5,
    orbitPosition: { left: '88%', top: '59%' },
    bobClass: 'anim-bob-b',
    variants: [{ label: '芭蕾', hex: '#e9aec4' }],
  },
  {
    id: 'maryJanes',
    name: '待添加鞋履槽',
    shortName: '鞋履槽',
    category: '鞋履',
    note: '添加新衣服后将自动同步为该套的鞋款',
    sweetBonus: 1,
    warmthBonus: 0,
    energyShift: 5,
    orbitPosition: { left: '72%', top: '79%' },
    bobClass: 'anim-bob-a',
    variants: [{ label: '丝绒', hex: '#523449' }],
  },
];

export const KITTEN_WHISPERS: Record<WeatherKey, string[]> = {
  sunny: [
    '咪呜！今天的阳光像草莓奶泡，快给衣柜添一条新裙子吧～',
    '提醒Muse：晴天出门可以多系一条珍珠发带哦！',
    '点下面「添加新衣服」，把你新生成的美裙挂进来～',
  ],
  windy: [
    '呼呼起风啦～适合给衣柜添一件风衣或小斗篷。',
    '有风的日子裙角飞起来超级像老电影，别忘了搭顶贝雷帽～',
    '本喵已经把衣架擦得亮晶晶，等你挂新衣服啦！',
  ],
  snowy: [
    '好冷好冷！本喵把尾巴卷起来了，快挂一件暖绒毛领斗篷进来～',
    '雪花配奶白或香芋紫毛衣一定超级温柔！',
    '点下面的加号，本喵帮你把冬日新装挂在最显眼的位置。',
  ],
  rainy: [
    '滴答滴答～雨天把浅色蕾丝收起来，深色丝绒更耐看！',
    '带一把透明伞出门吧，雨滴会替你打柔和滤镜。',
    '趁着下雨窝在家里，不如多上传几套新生成的参考图～',
  ],
  cloudy: [
    '多云是天然的胶片柔光灯！任何奶油粉紫都超衬肤色～',
    '本喵建议搭配一个缎面小蝴蝶结，甜而不腻刚刚好。',
    '衣柜已经腾空擦亮啦，随时点击「添加新衣服」开始吧！',
  ],
};

export const LUCKY_DARES: string[] = [
  '今日小签：出门前在左耳旁别一枚丝绒小发夹。',
  '今日小签：喷一下你最舍不得用的那一瓶玫瑰香水。',
  '今日小签：把包带调短两格，背出轻盈的法式比例。',
  '今日小签：对镜子里的自己眨一下眼再拉开门。',
  '今日小签：买一杯带有粉色元素的小甜饮奖励今天。',
  '今日小签：拍一张低头看玛丽珍鞋尖和光影的照片。',
  '今日小签：把手机壁纸换成今天这件裙子的主色调。',
  '今日小签：不用管别人怎么看，今天开心最大！',
];

export const DIARY_STICKERS = ['🎀', '🐾', '🍓', '☕', '🌧', '✉️', '🌙', '✦', '🍰', '🌷'];

export const MIX_OUTER_OPTIONS = [
  '无外搭（单穿）',
  '蝴蝶结烟粉短风衣',
  '奶油麻花针织开衫',
  '千鸟格小斗篷',
  '灰黑粗花呢短外套',
  '丁香粉毛领斗篷',
];

export const MIX_HEADWEAR_OPTIONS = [
  '芭蕾粉缎面蝴蝶结发箍',
  '珠光贝雷帽',
  '黑色宽边丝绒发箍',
  '珍珠细发卡一对',
  '奶油羊毛贝雷帽',
  '琥珀玳瑁抓夹',
];

export const MIX_BOW_COLORS = [
  { label: '曜石黑', hex: '#2f2030' },
  { label: '芭蕾粉', hex: '#ea9cb8' },
  { label: '香芋紫', hex: '#b59bd8' },
  { label: '奶油白', hex: '#f7ece6' },
  { label: '香槟金', hex: '#d4b078' },
];

export const MIX_BAG_OPTIONS = [
  '黑漆皮爱心金扣包',
  '草莓牛奶褶皱腋下包',
  '焦糖色邮差皮质托特',
  '珍珠链条黑绒小手包',
  '毛绒奶白云朵包',
  '深棕皮质剑桥包',
];

export const MIX_SHOES_OPTIONS = [
  '漆皮蝴蝶结玛丽珍粗跟',
  '深棕小方跟复古单鞋',
  '双搭扣厚底漆皮鞋',
  '奶白蝴蝶结浅口玛丽珍',
  '黑色切尔西微跟短靴',
  '雪地绒边小短靴',
];

export const MIX_SOCKS_OPTIONS = [
  '双层木耳边白短袜',
  '深酒红罗纹中筒袜',
  '薄雾黑半透短袜',
  '深灰及膝针织长袜',
  '羊绒保暖厚奶白袜',
];

export const MIX_PERFUME_OPTIONS = [
  '荔枝玫瑰与粉红胡椒',
  '红茶黑醋栗与雪松纸墨',
  '白桃洋甘菊与亚麻阳光',
  '焦糖饼干与杏仁牛奶',
  '苦橙鸢尾与巴黎雨后',
  '海盐鼠尾草与青梨汽水',
];
