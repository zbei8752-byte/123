/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { BookHeart, Layers, LayoutGrid, Plus, ReceiptText } from 'lucide-react';
import { AddOutfitModal } from './components/AddOutfitModal';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { DiaryDrawer } from './components/DiaryDrawer';
import { EnergyGauge } from './components/EnergyGauge';
import { GravityLever } from './components/GravityLever';
import { InteractiveBackdrop } from './components/InteractiveBackdrop';
import { MixMatchDrawer } from './components/MixMatchDrawer';
import { MoodCompass } from './components/MoodCompass';
import { DressFormIcon, MuseRibbonIcon } from './components/OrbitIcons';
import { OrbitStage } from './components/OrbitStage';
import { ReceiptTicketModal } from './components/ReceiptTicketModal';
import { SpecimenModal } from './components/SpecimenModal';
import { WardrobeRack } from './components/WardrobeRack';
import { WeatherDial } from './components/WeatherDial';
import { resolveWornPortrait } from './data/museAssetManifest';
import {
  DEFAULT_ORBIT_ACCESSORIES,
  KITTEN_WHISPERS,
  OUTFIT_CATALOG,
  WEATHER_META,
} from './data/wardrobeData';
import type {
  AccessoryKind,
  CustomMixLook,
  DiaryEntry,
  MoodKey,
  OutfitItem,
  PersistedWardrobeState,
  WeatherKey,
} from './types/wardrobe';
import {
  getTodayIsoDate,
  pickGravityOutfit,
  resolveEquippedAccessories,
  scoreOutfit,
} from './utils/gravityEngine';
import {
  getDefaultEquippedForOutfit,
  getOutfitOrbitAccessories,
} from './utils/outfitAccessories';
import { soundFx } from './utils/soundFx';
import { loadWardrobeState, saveWardrobeState } from './utils/storage';

export default function App() {
  const [state, setState] = useState<PersistedWardrobeState>(() => loadWardrobeState());
  const [isPulling, setIsPulling] = useState(false);
  const [kittenBubble, setKittenBubble] = useState<string | null>(null);
  const [kittenIdx, setKittenIdx] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [accessoryVariants, setAccessoryVariants] = useState<Record<AccessoryKind, number>>({
    pinkCoat: 0,
    creamBlouse: 0,
    plaidSkirt: 0,
    pinkBeret: 0,
    heartBag: 0,
    blackBow: 0,
    pinkBow: 0,
    maryJanes: 0,
  });

  // Drawers & Modals
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [mixMatchOpen, setMixMatchOpen] = useState(false);
  const [diaryOpen, setDiaryOpen] = useState(false);
  const [specimenId, setSpecimenId] = useState<string | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveWardrobeState(state);
  }, [state]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2400);
  };

  const allOutfits = useMemo<OutfitItem[]>(
    () => [...OUTFIT_CATALOG, ...state.customOutfits],
    [state.customOutfits],
  );

  const currentOutfit = useMemo<OutfitItem | null>(
    () =>
      allOutfits.length === 0
        ? null
        : allOutfits.find((o) => o.id === state.lastOutfitId) ?? allOutfits[0],
    [allOutfits, state.lastOutfitId],
  );

  const currentOrbitAccessories = useMemo(
    () =>
      currentOutfit
        ? getOutfitOrbitAccessories(currentOutfit)
        : DEFAULT_ORBIT_ACCESSORIES,
    [currentOutfit],
  );

  const currentEquippedIds = useMemo<AccessoryKind[]>(
    () =>
      currentOutfit
        ? state.equippedByOutfit[currentOutfit.id] ??
          getDefaultEquippedForOutfit(currentOutfit)
        : [],
    [state.equippedByOutfit, currentOutfit],
  );

  const equippedAccessories = useMemo(
    () => resolveEquippedAccessories(currentOrbitAccessories, currentEquippedIds),
    [currentOrbitAccessories, currentEquippedIds],
  );

  const currentWornPortrait = useMemo(
    () =>
      currentOutfit
        ? resolveWornPortrait(currentOutfit, state.uploadedWornImages)
        : null,
    [currentOutfit, state.uploadedWornImages],
  );

  const currentBreakdown = useMemo(
    () =>
      currentOutfit
        ? scoreOutfit(currentOutfit, state.lastCriteria, equippedAccessories)
        : null,
    [currentOutfit, state.lastCriteria, equippedAccessories],
  );

  const todayIso = getTodayIsoDate();
  const isLoggedToday = useMemo(
    () =>
      currentOutfit
        ? state.diary.some((d) => d.date === todayIso && d.outfitId === currentOutfit.id)
        : false,
    [state.diary, todayIso, currentOutfit],
  );

  const specimenOutfit = useMemo(
    () => (specimenId ? allOutfits.find((o) => o.id === specimenId) ?? null : null),
    [specimenId, allOutfits],
  );

  const specimenWornPortrait = useMemo(
    () =>
      specimenOutfit
        ? resolveWornPortrait(specimenOutfit, state.uploadedWornImages)
        : null,
    [specimenOutfit, state.uploadedWornImages],
  );

  const specimenBreakdown = useMemo(
    () =>
      specimenOutfit
        ? scoreOutfit(specimenOutfit, state.lastCriteria, equippedAccessories)
        : null,
    [specimenOutfit, state.lastCriteria, equippedAccessories],
  );

  const specimenWearCount = useMemo(
    () =>
      specimenOutfit
        ? state.diary.filter((d) => d.outfitId === specimenOutfit.id).length
        : 0,
    [specimenOutfit, state.diary],
  );

  const latestRef = useRef({
    allOutfits,
    criteria: state.lastCriteria,
    equippedAccessories,
    currentOutfitId: currentOutfit?.id ?? '',
    soundEnabled: state.settings.soundEnabled,
  });
  latestRef.current = {
    allOutfits,
    criteria: state.lastCriteria,
    equippedAccessories,
    currentOutfitId: currentOutfit?.id ?? '',
    soundEnabled: state.settings.soundEnabled,
  };

  const updateWeather = (weather: WeatherKey) => {
    soundFx.playDialTick(state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      lastCriteria: { ...prev.lastCriteria, weather },
    }));
  };

  const updateMood = (mood: MoodKey) => {
    soundFx.playDialTick(state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      lastCriteria: { ...prev.lastCriteria, mood },
    }));
  };

  const updateEnergy = (energy: number) => {
    setState((prev) => ({
      ...prev,
      lastCriteria: { ...prev.lastCriteria, energy },
    }));
  };

  const handleSelectOutfit = (id: string) => {
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => ({ ...prev, lastOutfitId: id }));
  };

  const handleToggleFavorite = (id: string) => {
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => {
      const exists = prev.favorites.includes(id);
      const favorites = exists
        ? prev.favorites.filter((f) => f !== id)
        : [...prev.favorites, id];
      return { ...prev, favorites };
    });
  };

  const handleToggleAccessory = (id: AccessoryKind) => {
    if (!currentOutfit) return;
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => {
      const base =
        prev.equippedByOutfit[currentOutfit.id] ??
        getDefaultEquippedForOutfit(currentOutfit);
      const exists = base.includes(id);
      const next = exists ? base.filter((a) => a !== id) : [...base, id];
      return {
        ...prev,
        activeAccessories: next,
        equippedByOutfit: {
          ...prev.equippedByOutfit,
          [currentOutfit.id]: next,
        },
      };
    });
  };

  const handleCycleAccessoryVariant = (id: AccessoryKind) => {
    if (!currentOutfit) return;
    const acc = currentOrbitAccessories.find((a) => a.id === id);
    if (!acc) return;
    soundFx.playDialTick(state.settings.soundEnabled);
    setAccessoryVariants((prev) => {
      const nextIdx = ((prev[id] ?? 0) + 1) % acc.variants.length;
      showToast(`${acc.shortName}切换为「${acc.variants[nextIdx].label}」`);
      return { ...prev, [id]: nextIdx };
    });
  };

  const handleUploadWornImage = (outfitId: string, file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) return;
      const img = new Image();
      img.onload = () => {
        const maxH = 900;
        const scale = img.height > maxH ? maxH / img.height : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/png');
        soundFx.playRevealChime(state.settings.soundEnabled);
        setState((prev) => ({
          ...prev,
          uploadedWornImages: {
            ...prev.uploadedWornImages,
            [outfitId]: compressed,
          },
        }));
        showToast('已替换该套装的中央人物上身图！');
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleResetWornImage = (outfitId: string) => {
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => {
      const next = { ...prev.uploadedWornImages };
      delete next[outfitId];
      return { ...prev, uploadedWornImages: next };
    });
    showToast('已恢复默认人物立绘');
  };

  const handlePullLever = () => {
    if (isPulling) return;
    if (latestRef.current.allOutfits.length === 0) {
      soundFx.playKittenChirp(latestRef.current.soundEnabled);
      setKittenBubble('衣柜还是空的呢，先点「添加新衣服」挂入你的穿搭吧～');
      showToast('衣柜暂时是空的，先添加新衣服吧！');
      setAddModalOpen(true);
      return;
    }

    setIsPulling(true);
    soundFx.playLeverPull(latestRef.current.soundEnabled);

    window.setTimeout(() => {
      const latest = latestRef.current;
      const pick = pickGravityOutfit(
        latest.allOutfits,
        latest.criteria,
        latest.equippedAccessories,
        { excludeId: latest.allOutfits.length > 1 ? latest.currentOutfitId : undefined },
      );
      soundFx.playRevealChime(latest.soundEnabled);
      setState((prev) => ({ ...prev, lastOutfitId: pick.outfit.id }));
      setIsPulling(false);
      setKittenBubble(pick.outfit.kittenQuote);
      showToast(`引力锁定：#${pick.outfit.number} ${pick.outfit.name}（${pick.breakdown.total}分）`);
    }, 620);
  };

  const handleClickKitten = () => {
    soundFx.playKittenChirp(state.settings.soundEnabled);
    const pool = currentOutfit
      ? [...KITTEN_WHISPERS[state.lastCriteria.weather], currentOutfit.kittenQuote]
      : KITTEN_WHISPERS[state.lastCriteria.weather];
    const nextQuote = pool[kittenIdx % pool.length];
    setKittenIdx((i) => i + 1);
    setKittenBubble(nextQuote);
  };

  const handleLogToday = (outfitId?: string) => {
    const targetId = outfitId ?? currentOutfit?.id;
    if (!targetId) {
      showToast('先添加一套衣服再记录手账吧～');
      return;
    }
    const outfit = allOutfits.find((o) => o.id === targetId);
    if (!outfit) return;
    soundFx.playRevealChime(state.settings.soundEnabled);
    const entry: DiaryEntry = {
      date: todayIso,
      outfitId: targetId,
      weather: state.lastCriteria.weather,
      mood: state.lastCriteria.mood,
      energy: state.lastCriteria.energy,
      accessoryIds: [...currentEquippedIds],
      note: `${WEATHER_META[state.lastCriteria.weather].short}打卡 · 穿了 ${outfit.name}`,
      sticker:
        state.lastCriteria.mood === 'sweet'
          ? '🎀'
          : state.lastCriteria.mood === 'happy'
            ? '🍓'
            : state.lastCriteria.mood === 'cool'
              ? '🌙'
              : '☕',
      createdAt: Date.now(),
    };
    setState((prev) => ({
      ...prev,
      diary: [...prev.diary.filter((d) => d.date !== todayIso), entry],
    }));
    showToast(`已将「${outfit.name}」记入今日穿搭手账`);
  };

  const handleSaveDiaryEntry = (entry: DiaryEntry) => {
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      diary: [...prev.diary.filter((d) => d.date !== entry.date), entry],
    }));
    showToast(`已保存 ${entry.date} 的手账记录`);
  };

  const handleDeleteDiaryEntry = (date: string) => {
    setState((prev) => ({
      ...prev,
      diary: prev.diary.filter((d) => d.date !== date),
    }));
  };

  const handleCreateOutfit = (outfit: OutfitItem, wornDataUrl?: string) => {
    soundFx.playRevealChime(state.settings.soundEnabled);
    setState((prev) => ({
      ...prev,
      customOutfits: [...prev.customOutfits, outfit],
      lastOutfitId: outfit.id,
      uploadedWornImages: wornDataUrl
        ? { ...prev.uploadedWornImages, [outfit.id]: wornDataUrl }
        : prev.uploadedWornImages,
    }));
    setKittenBubble(`哇！新衣服「${outfit.name}」挂上衣架啦，好好看！`);
    showToast(`已将「${outfit.name}」挂入衣柜！`);
  };

  const handleDeleteOutfit = (id: string) => {
    soundFx.playSoftPop(state.settings.soundEnabled);
    setState((prev) => {
      const customOutfits = prev.customOutfits.filter((o) => o.id !== id);
      const favorites = prev.favorites.filter((f) => f !== id);
      const uploadedWornImages = { ...prev.uploadedWornImages };
      delete uploadedWornImages[id];
      const nextLast =
        prev.lastOutfitId === id ? customOutfits[0]?.id ?? '' : prev.lastOutfitId;
      return {
        ...prev,
        customOutfits,
        favorites,
        uploadedWornImages,
        lastOutfitId: nextLast,
      };
    });
    if (specimenId === id) setSpecimenId(null);
    showToast('已从衣柜移除');
  };

  const handleSaveMixLook = (look: CustomMixLook) => {
    soundFx.playRevealChime(state.settings.soundEnabled);
    setState((prev) => ({ ...prev, customLooks: [look, ...prev.customLooks] }));
  };

  const handleDeleteMixLook = (id: string) => {
    setState((prev) => ({
      ...prev,
      customLooks: prev.customLooks.filter((l) => l.id !== id),
    }));
  };

  const openReceiptSafely = () => {
    if (!currentOutfit) {
      showToast('先添加一套衣服才能生成今日小票哦～');
      return;
    }
    setReceiptOpen(true);
  };

  const velvet = state.settings.velvetLamp;

  return (
    <div
      className={`lab-grid-bg relative flex min-h-screen w-full items-center justify-center overflow-x-clip p-2 sm:p-4 lg:p-5 ${
        velvet ? 'night-canvas' : ''
      }`}
    >
      {/* Full-viewport Mouse-Reactive Silk-Pearl & Stardust Canvas Backdrop */}
      <InteractiveBackdrop
        velvetLamp={velvet}
        motionEnabled={state.settings.orbitMotion}
      />

      {/* Main Frosted Porcelain-Pearl Atelier Chassis */}
      <main
        className={`chassis-surface relative z-10 flex w-full max-w-[1400px] flex-col justify-between overflow-hidden rounded-[34px] px-4 py-4 transition-all duration-500 sm:px-7 sm:py-5 ${
          velvet ? 'lamp-velvet' : ''
        } ${state.settings.orbitMotion ? '' : 'orbit-paused'}`}
      >
        {/* Corner Pearl Pins */}
        <span className="rivet-dot pointer-events-none absolute left-4 top-4 z-20" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute right-4 top-4 z-20" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute bottom-4 left-4 z-20" aria-hidden="true" />
        <span className="rivet-dot pointer-events-none absolute bottom-4 right-4 z-20" aria-hidden="true" />

        {/* TOP BAR */}
        <header className="relative z-20 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="enamel-plaque inline-flex items-center gap-2.5 self-start rounded-2xl px-4 py-2 sm:px-6 sm:py-2.5">
            <span className="rivet-dot hidden sm:inline-block" aria-hidden="true" />
            <h1 className="font-plaque inline-flex items-center gap-2 text-lg font-bold tracking-[0.06em] text-[#341c30] sm:text-[25px] sm:leading-none">
              <span>今天穿什么，由引力决定</span>
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0 text-[#df6293]"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z" />
              </svg>
            </h1>
            <span className="rivet-dot hidden sm:inline-block" aria-hidden="true" />
          </div>

          <nav
            aria-label="衣橱功能导航"
            className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold ${
              velvet ? 'text-[#f6e8f8]' : 'text-[#462942]'
            }`}
          >
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="flex cursor-pointer items-center gap-1 whitespace-nowrap text-[#d95284] transition-opacity hover:opacity-75"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>添加新衣服</span>
            </button>
            <button
              type="button"
              onClick={() => setArchiveOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-70"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>衣橱总览</span>
            </button>
            <button
              type="button"
              onClick={() => setMixMatchOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-70"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>叠穿台</span>
            </button>
            <button
              type="button"
              onClick={() => setDiaryOpen(true)}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-70"
            >
              <BookHeart className="h-3.5 w-3.5" />
              <span>穿搭手账</span>
            </button>
            <button
              type="button"
              onClick={openReceiptSafely}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap transition-opacity hover:opacity-70"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              <span>今日小票</span>
            </button>
          </nav>

          <div className="hidden flex-col items-center leading-none sm:flex">
            <MuseRibbonIcon className="h-4 w-7" color={velvet ? '#f2a8c6' : '#e06798'} />
            <div
              className={`font-display-serif text-[32px] font-bold tracking-[0.14em] ${
                velvet ? 'text-[#fff0f8]' : 'text-[#392035]'
              }`}
            >
              MUSE
            </div>
            <div
              className={`font-display-serif -mt-0.5 text-[11px] italic tracking-[0.14em] ${
                velvet ? 'text-[#e3c8e8]' : 'text-[#7c5070]'
              }`}
            >
              gravity wardrobe
            </div>
          </div>
        </header>

        {/* CENTER 3-COLUMN INSTRUMENT STAGE */}
        <div className="relative z-10 mt-4 grid grid-cols-1 items-center gap-6 lg:mt-2 lg:grid-cols-[240px_minmax(0,1fr)_270px] lg:gap-4">
          <div className="order-2 flex flex-row flex-wrap items-start justify-center gap-6 lg:order-1 lg:flex-col lg:items-center lg:gap-7">
            <WeatherDial value={state.lastCriteria.weather} onChange={updateWeather} />
            <EnergyGauge value={state.lastCriteria.energy} onChange={updateEnergy} />
          </div>

          <div className="order-1 flex w-full flex-col items-center lg:order-2">
            <OrbitStage
              outfit={currentOutfit}
              wornPortrait={currentWornPortrait}
              breakdown={currentBreakdown}
              criteria={state.lastCriteria}
              accessories={currentOrbitAccessories}
              activeAccessories={currentEquippedIds}
              accessoryVariants={accessoryVariants}
              isFavorite={currentOutfit ? state.favorites.includes(currentOutfit.id) : false}
              isPulling={isPulling}
              orbitMotion={state.settings.orbitMotion}
              stageMode={state.settings.stageMode}
              onChangeStageMode={(stageMode) =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, stageMode },
                }))
              }
              onToggleAccessory={handleToggleAccessory}
              onCycleAccessoryVariant={handleCycleAccessoryVariant}
              onToggleFavorite={handleToggleFavorite}
              onOpenSpecimen={() => {
                if (currentOutfit) setSpecimenId(currentOutfit.id);
              }}
              onOpenAddOutfit={() => setAddModalOpen(true)}
              onLogToday={() => handleLogToday()}
              onOpenReceipt={openReceiptSafely}
              isLoggedToday={isLoggedToday}
            />
          </div>

          <div className="order-3 flex flex-row flex-wrap items-start justify-center gap-6 lg:flex-col lg:items-end lg:gap-7">
            <MoodCompass
              value={state.lastCriteria.mood}
              onChange={updateMood}
              orbitMotion={state.settings.orbitMotion}
              soundEnabled={state.settings.soundEnabled}
              velvetLamp={velvet}
              onToggleOrbit={() => {
                soundFx.playSoftPop(state.settings.soundEnabled);
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, orbitMotion: !prev.settings.orbitMotion },
                }));
              }}
              onToggleSound={() =>
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
                }))
              }
              onToggleLamp={() => {
                soundFx.playDialTick(state.settings.soundEnabled);
                setState((prev) => ({
                  ...prev,
                  settings: { ...prev.settings, velvetLamp: !prev.settings.velvetLamp },
                }));
              }}
            />
            <div className="lg:pr-3">
              <GravityLever
                onPull={handlePullLever}
                onDragTick={() => soundFx.playDialTick(state.settings.soundEnabled)}
                isPulling={isPulling}
                matchScore={currentBreakdown?.total ?? null}
              />
            </div>
          </div>
        </div>

        {/* BOTTOM ROW: Hanging Rack (with + 添加新衣服) + Spec Plaque */}
        <div className="relative z-20 mt-14 flex flex-col gap-4 lg:mt-10 lg:flex-row lg:items-end lg:gap-6">
          <div className="min-w-0 flex-1 lg:-rotate-[0.6deg]">
            <WardrobeRack
              outfits={allOutfits}
              selectedId={currentOutfit?.id ?? ''}
              favorites={state.favorites}
              kittenBubble={kittenBubble}
              onSelect={handleSelectOutfit}
              onOpenSpecimen={(id) => setSpecimenId(id)}
              onOpenAddOutfit={() => setAddModalOpen(true)}
              onClickKitten={handleClickKitten}
              onDismissBubble={() => setKittenBubble(null)}
            />
          </div>

          <button
            type="button"
            onClick={openReceiptSafely}
            aria-label="打开穿搭小票打印机"
            title={currentOutfit ? '点击打印今日穿搭小票' : '先添加衣服再打印小票'}
            className="enamel-plaque group flex shrink-0 cursor-pointer items-center justify-between gap-4 self-end rounded-2xl px-5 py-3 text-left transition-transform duration-150 hover:-translate-y-0.5 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d95284]"
          >
            <div>
              <div className="font-mono-spec text-base font-bold tracking-wider text-[#392035]">
                {currentOutfit ? currentOutfit.code : 'EMPTY'}
              </div>
              <div className="font-display-serif mt-0.5 text-[11px] font-semibold leading-tight tracking-[0.12em] text-[#704664]">
                FASHION ORBIT
                <br />
                LABORATORY
              </div>
              <div className="mt-1 text-[10px] font-medium text-[#b54574] group-hover:underline">
                {currentOutfit ? '打印今日小票 →' : '等待新装入柜'}
              </div>
            </div>
            <DressFormIcon className="h-[80px] w-11 opacity-80" />
          </button>
        </div>

        {/* Transient Gentle Toast */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="enamel-plaque anim-plate-enter pointer-events-none fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full px-5 py-2 text-xs font-semibold text-[#392035] shadow-xl"
          >
            {toastMsg}
          </div>
        )}
      </main>

      {/* Modals & Drawers */}
      <AddOutfitModal
        open={addModalOpen}
        existingCount={allOutfits.length}
        onClose={() => setAddModalOpen(false)}
        onCreate={handleCreateOutfit}
      />

      <SpecimenModal
        outfit={specimenOutfit}
        wornPortrait={specimenWornPortrait}
        breakdown={specimenBreakdown}
        isFavorite={specimenOutfit ? state.favorites.includes(specimenOutfit.id) : false}
        isLoggedToday={
          specimenOutfit
            ? state.diary.some((d) => d.date === todayIso && d.outfitId === specimenOutfit.id)
            : false
        }
        wearCount={specimenWearCount}
        onClose={() => setSpecimenId(null)}
        onToggleFavorite={handleToggleFavorite}
        onLogToday={(id) => handleLogToday(id)}
        onOpenReceipt={(id) => {
          setSpecimenId(null);
          handleSelectOutfit(id);
          setReceiptOpen(true);
        }}
        onUploadWornImage={handleUploadWornImage}
        onResetWornImage={handleResetWornImage}
        onDeleteCustom={handleDeleteOutfit}
      />

      <ArchiveDrawer
        open={archiveOpen}
        outfits={allOutfits}
        selectedId={currentOutfit?.id ?? ''}
        favorites={state.favorites}
        criteria={state.lastCriteria}
        onClose={() => setArchiveOpen(false)}
        onSelectOutfit={handleSelectOutfit}
        onToggleFavorite={handleToggleFavorite}
        onOpenAddOutfit={() => setAddModalOpen(true)}
        onDeleteOutfit={handleDeleteOutfit}
      />

      <MixMatchDrawer
        open={mixMatchOpen}
        outfits={allOutfits}
        activeOutfitId={currentOutfit?.id ?? ''}
        savedLooks={state.customLooks}
        onClose={() => setMixMatchOpen(false)}
        onSaveLook={handleSaveMixLook}
        onDeleteLook={handleDeleteMixLook}
        onApplyLookOutfit={handleSelectOutfit}
      />

      <DiaryDrawer
        open={diaryOpen}
        outfits={allOutfits}
        diary={state.diary}
        favorites={state.favorites}
        activeOutfitId={currentOutfit?.id ?? ''}
        criteria={state.lastCriteria}
        onClose={() => setDiaryOpen(false)}
        onSaveEntry={handleSaveDiaryEntry}
        onDeleteEntry={handleDeleteDiaryEntry}
        onSelectOutfit={handleSelectOutfit}
      />

      <ReceiptTicketModal
        open={receiptOpen}
        outfit={currentOutfit}
        breakdown={currentBreakdown}
        criteria={state.lastCriteria}
        accessoryNames={equippedAccessories.map((a) => a.shortName)}
        onClose={() => setReceiptOpen(false)}
      />
    </div>
  );
}
