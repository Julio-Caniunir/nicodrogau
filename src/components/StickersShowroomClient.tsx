'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Bike, Maximize2, RefreshCw, Sparkles } from 'lucide-react';
import { HoloStickerCard } from '@/components/HoloStickerCard';
import { DigitalStickerModal } from '@/components/DigitalStickerModal';
import { MOTO_MODELS } from '@/lib/moto-sticker-art';
import { buildStickerCardLayers, generateDigitalSticker } from '@/lib/sticker-generator';

interface ShowcaseSlot {
  rarityId: string;
  holoLabel: string;
  defaultNumber: string;
}

const SHOWROOM_RAFFLE_ID = 'showroom-motos-nicodograu';
const SHOWROOM_RAFFLE_SLUG = 'showroom-motos-do-grau';
const SHOWROOM_RAFFLE_TITLE = 'Showroom Oficial · Motos & Stunt Do Grau';
const SHOWROOM_ORDER_CODE = 'ND-MOTO';

const RARITY_SLOTS: ShowcaseSlot[] = [
  { rarityId: 'common', holoLabel: 'Reverse Holo', defaultNumber: '0000' },
  { rarityId: 'uncommon', holoLabel: 'Regular Scanline Holo', defaultNumber: '0001' },
  { rarityId: 'copper', holoLabel: 'Brushed Bronze Foil', defaultNumber: '0002' },
  { rarityId: 'rare', holoLabel: 'Cosmos Galaxy Holo', defaultNumber: '0003' },
  { rarityId: 'silver-ice', holoLabel: 'Frost Mirror Foil', defaultNumber: '0004' },
  { rarityId: 'super-rare', holoLabel: 'V-Strike Diagonal Holo', defaultNumber: '0005' },
  { rarityId: 'ultra-rare', holoLabel: 'Amazing Burst Foil', defaultNumber: '0006' },
  { rarityId: 'toxic-volt', holoLabel: 'Volt Grid Foil', defaultNumber: '0007' },
  { rarityId: 'epic', holoLabel: 'Radiant Prism Foil', defaultNumber: '0008' },
  { rarityId: 'crimson-blaze', holoLabel: 'Ember Flame Foil', defaultNumber: '0009' },
  { rarityId: 'vmax', holoLabel: 'VMAX Polychrome Foil', defaultNumber: '0010' },
  { rarityId: 'mythic', holoLabel: 'Rainbow Secret Holo', defaultNumber: '0011' },
  { rarityId: 'cosmic-void', holoLabel: 'Void Nebula Foil', defaultNumber: '0012' },
  { rarityId: 'legendary', holoLabel: 'Secret Gold Foil', defaultNumber: '0013' },
  { rarityId: 'dograu-god', holoLabel: 'Black Label Prismatic', defaultNumber: '0014' },
  { rarityId: 'founder-myth', holoLabel: 'Royal Diamond Iridescent', defaultNumber: '0015' },
];

const HOLO_LABEL_BY_RARITY = Object.fromEntries(
  RARITY_SLOTS.map((s) => [s.rarityId, s.holoLabel])
);

function findNextForRarity(targetRarity: string, startAfter: number): string {
  for (let offset = 1; offset <= 10000; offset += 1) {
    const candidate = (startAfter + offset) % 10000;
    const num = String(candidate).padStart(4, '0');
    const spec = generateDigitalSticker({
      raffleId: SHOWROOM_RAFFLE_ID,
      raffleTitle: SHOWROOM_RAFFLE_TITLE,
      raffleSlug: SHOWROOM_RAFFLE_SLUG,
      ticketNumber: num,
      orderCode: SHOWROOM_ORDER_CODE,
    });
    if (spec.rarity.id === targetRarity) return num;
  }
  return String(startAfter).padStart(4, '0');
}

function findNextForModel(targetModelId: string, startAfter: number): string {
  for (let offset = 1; offset <= 10000; offset += 1) {
    const candidate = (startAfter + offset) % 10000;
    const num = String(candidate).padStart(4, '0');
    const spec = generateDigitalSticker({
      raffleId: SHOWROOM_RAFFLE_ID,
      raffleTitle: SHOWROOM_RAFFLE_TITLE,
      raffleSlug: SHOWROOM_RAFFLE_SLUG,
      ticketNumber: num,
      orderCode: SHOWROOM_ORDER_CODE,
    });
    if (spec.moto.model.id === targetModelId) return num;
  }
  return String(startAfter).padStart(4, '0');
}

export function StickersShowroomClient() {
  const [mode, setMode] = useState<'models' | 'rarities'>('models');
  const [rarityNumbers, setRarityNumbers] = useState<string[]>(() =>
    RARITY_SLOTS.map((slot, idx) => findNextForRarity(slot.rarityId, idx * 17))
  );
  const [modelNumbers, setModelNumbers] = useState<string[]>(() =>
    MOTO_MODELS.map((m, idx) => findNextForModel(m.id, idx * 13))
  );
  const [modalIdx, setModalIdx] = useState<number | null>(null);

  const cards = useMemo(() => {
    const activeNums = mode === 'rarities' ? rarityNumbers : modelNumbers;
    return activeNums.map((ticketNumber) => {
      const spec = generateDigitalSticker({
        raffleId: SHOWROOM_RAFFLE_ID,
        raffleTitle: SHOWROOM_RAFFLE_TITLE,
        raffleSlug: SHOWROOM_RAFFLE_SLUG,
        ticketNumber,
        orderCode: SHOWROOM_ORDER_CODE,
      });
      const layers = buildStickerCardLayers(spec, {
        responsive: true,
        logoHref: '/images/brand/logo-nicodograu.webp',
      });
      return { spec, layers };
    });
  }, [mode, modelNumbers, rarityNumbers]);

  function handleShuffle() {
    if (mode === 'rarities') {
      setRarityNumbers((prev) =>
        RARITY_SLOTS.map((slot, idx) => findNextForRarity(slot.rarityId, Number(prev[idx] ?? 0)))
      );
    } else {
      setModelNumbers((prev) =>
        MOTO_MODELS.map((m, idx) => findNextForModel(m.id, Number(prev[idx] ?? 0)))
      );
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio
          </Link>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-white flex items-center gap-2.5">
            <Bike className="w-7 h-7 text-[#FF5A1F]" />
            Showroom Stickers Motos &amp; Stunt
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {mode === 'models'
              ? 'Vista de los 20 stickers HD únicos de motos y stunt (con 7 variantes de pintura y 5 acabados sobre 16 rarezas).'
              : 'Vista de las 16 rarezas holográficas (desde Común 28% hasta Reliquia 1/1000).'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex p-1 rounded-xl bg-[#0C1018] border border-white/10">
            <button
              type="button"
              onClick={() => setMode('models')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'models'
                  ? 'bg-[#FF5A1F] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              20 Modelos &amp; Stunt
            </button>
            <button
              type="button"
              onClick={() => setMode('rarities')}
              className={`px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                mode === 'rarities'
                  ? 'bg-[#FF5A1F] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              16 Rarezas Holo
            </button>
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-xs sm:text-sm inline-flex items-center gap-2 studio-glow cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            {mode === 'models' ? 'Probar otros colores / extras' : 'Probar otras 16 Motos'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map(({ spec, layers }, idx) => (
          <div
            key={`${mode}-${idx}-${spec.ticketNumber}`}
            className="rounded-3xl bg-[#0C1018] border border-white/10 p-5 flex flex-col items-center gap-4 shadow-xl"
          >
            <div className="w-full flex items-center justify-between gap-2">
              <span
                className="px-2.5 py-1 rounded-full font-mono-num text-[11px] font-bold"
                style={{
                  backgroundColor: spec.rarity.accentSoft,
                  color: spec.rarity.textAccent,
                  border: `1px solid ${spec.rarity.border}66`,
                }}
              >
                {spec.rarity.label} ({spec.rarity.chanceLabel})
              </span>
              <span className="text-[11px] font-semibold text-slate-300 truncate">
                {HOLO_LABEL_BY_RARITY[spec.rarity.id] || 'Holo'}
              </span>
            </div>

            <HoloStickerCard
              backdropSvg={layers.backdropSvg}
              characterSvg={layers.characterSvg}
              rarityId={spec.rarity.id}
              accentColor={spec.rarity.accent}
            />

            <div className="w-full pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-white truncate flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF7A45] shrink-0" />
                  {spec.moto.model.label} · {spec.moto.colorway.label}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  #{spec.ticketNumber} · {spec.moto.aura.label} · {spec.serialCode}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalIdx(idx)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF5A1F]/15 hover:bg-[#FF5A1F]/30 border border-[#FF5A1F]/40 text-[11px] font-bold text-[#FF7A45] cursor-pointer transition-colors"
              >
                <Maximize2 className="w-3 h-3" />
                Ver Carta
              </button>
            </div>
          </div>
        ))}
      </div>

      <DigitalStickerModal
        open={modalIdx !== null}
        onClose={() => setModalIdx(null)}
        raffleId={SHOWROOM_RAFFLE_ID}
        raffleTitle={SHOWROOM_RAFFLE_TITLE}
        raffleSlug={SHOWROOM_RAFFLE_SLUG}
        orderCode={SHOWROOM_ORDER_CODE}
        ticketNumbers={cards.map((c) => c.spec.ticketNumber)}
        initialIndex={modalIdx ?? 0}
      />
    </div>
  );
}
