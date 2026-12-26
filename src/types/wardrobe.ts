export type WeatherKey = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';
export type MoodKey = 'sweet' | 'happy' | 'lazy' | 'cool';

export interface OutfitPieces {
  outer?: string;
  top: string;
  bottomOrDress: string;
  shoes: string;
  bag: string;
  headwear: string;
  socks: string;
}

export interface OutfitItem {
  id: string;
  number: number;
  code: string;
  name: string;
  subtitle: string;
  image: string;
  category: '连衣裙' | '套装' | '外套叠穿' | '学院风' | '茶歇裙';
  weathers: WeatherKey[];
  moods: MoodKey[];
  energyRange: [number, number];
  warmth: number; // 1–5
  sweetness: number; // 1–5
  colors: string[];
  pieces: OutfitPieces;
  fabricNote: string;
  perfumePairing: string;
  luckyWhisper: string;
  kittenQuote: string;
  tags: string[];
  /** 可选：该套装穿上后的人物全身透明立绘路径（如 /assets/worn/worn-01.png） */
  wornImage?: string;
  /** 可选：该套装专属的 8 个轨道配饰覆盖（留空则按单品和配色自动生成） */
  customOrbitAccessories?: OrbitAccessory[];
  isCustom?: boolean;
}

export type AccessoryKind =
  | 'pinkCoat'
  | 'creamBlouse'
  | 'plaidSkirt'
  | 'pinkBeret'
  | 'heartBag'
  | 'blackBow'
  | 'pinkBow'
  | 'maryJanes';

export interface OrbitAccessory {
  id: AccessoryKind;
  name: string;
  shortName: string;
  category: '外套' | '上装' | '下装' | '帽饰' | '包袋' | '发饰' | '鞋履';
  note: string;
  sweetBonus: number;
  warmthBonus: number;
  energyShift: number;
  orbitPosition: {
    left: string;
    top: string;
  };
  bobClass: 'anim-bob-a' | 'anim-bob-b';
  variants: { label: string; hex: string }[];
  /** 可选：真实生成/抠图后的配饰透明 PNG 路径 */
  image?: string;
}

export interface DiaryEntry {
  date: string; // YYYY-MM-DD
  outfitId: string;
  weather: WeatherKey;
  mood: MoodKey;
  energy: number;
  accessoryIds: AccessoryKind[];
  note: string;
  sticker: string;
  createdAt: number;
}

export interface CustomMixLook {
  id: string;
  name: string;
  baseOutfitId: string;
  outer: string;
  headwear: string;
  bowColor: string;
  bag: string;
  shoes: string;
  socks: string;
  perfume: string;
  note: string;
  createdAt: number;
}

export interface WardrobeCriteria {
  weather: WeatherKey;
  mood: MoodKey;
  energy: number; // 0–100
}

export interface WardrobeFilters {
  weather: WeatherKey | 'all';
  mood: MoodKey | 'all';
  onlyFavorites: boolean;
  query: string;
}

export interface WardrobeSettings {
  orbitMotion: boolean;
  soundEnabled: boolean;
  velvetLamp: boolean;
  stageMode: 'muse' | 'outfit' | 'both';
}

export interface PersistedWardrobeState {
  version: number;
  favorites: string[];
  diary: DiaryEntry[];
  customOutfits: OutfitItem[];
  customLooks: CustomMixLook[];
  settings: WardrobeSettings;
  lastOutfitId: string;
  lastCriteria: WardrobeCriteria;
  activeAccessories: AccessoryKind[];
  /** 每套服装独立记住已勾选的轨道配饰 */
  equippedByOutfit: Record<string, AccessoryKind[]>;
  /** 浏览器端直接上传预览的人物上身效果图（key = outfit.id） */
  uploadedWornImages: Record<string, string>;
}

export interface GravityScoreBreakdown {
  outfitId: string;
  total: number; // 0–100
  weatherScore: number;
  moodScore: number;
  energyScore: number;
  accessoryBonus: number;
  reasons: string[];
}

export interface CustomOutfitDraft {
  name: string;
  subtitle: string;
  category: OutfitItem['category'];
  weathers: WeatherKey[];
  moods: MoodKey[];
  energyMin: number;
  energyMax: number;
  warmth: number;
  sweetness: number;
  primaryColor: string;
  secondaryColor: string;
  dressName: string;
  shoes: string;
  bag: string;
  perfumePairing: string;
  luckyWhisper: string;
  templateImage: string;
}
