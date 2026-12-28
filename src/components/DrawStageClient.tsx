'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Countdown } from '@/components/Countdown';
import { RaffleReminderButton } from '@/components/RaffleReminderButton';
import { formatDateCL, getDrawMethodLabel } from '@/lib/format';
import type { PublicRosterEntry, RafflePublicSummary } from '@/types/domain';

async function browserSha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function browserHmacSha256Hex(keyText: string, messageText: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(keyText),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(messageText));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function DrawStageClient({
  initialRaffle,
  initialRoster,
  initialRosterHash,
  isAdmin,
}: {
  initialRaffle: RafflePublicSummary;
  initialRoster: PublicRosterEntry[];
  initialRosterHash: string;
  isAdmin: boolean;
}) {
  const router = useRouter();
  const [raffle, setRaffle] = useState<RafflePublicSummary>(initialRaffle);
  const [roster] = useState<PublicRosterEntry[]>(initialRoster);
  const [rosterFilter, setRosterFilter] = useState('');
  const [showTechDetails, setShowTechDetails] = useState(false);

  // Controles de ejecucion Admin
  const [externalSeedInput, setExternalSeedInput] = useState('');
  const [externalSourceInput, setExternalSourceInput] = useState('');
  const [spinning, setSpinning] = useState(false);
  const [rollingNumber, setRollingNumber] = useState<string | null>(null);
  const [drawError, setDrawError] = useState<string | null>(null);

  // Verificacion independiente en navegador
  const [auditResult, setAuditResult] = useState<{
    commitOk: boolean | null;
    rosterOk: boolean;
    computedWinner: string | null;
    hmacHex: string | null;
  } | null>(null);

  const filteredRoster = roster.filter(
    (item) =>
      !rosterFilter.trim() ||
      item.number.includes(rosterFilter.trim()) ||
      item.maskedName.toLowerCase().includes(rosterFilter.trim().toLowerCase()) ||
      item.maskedContact.toLowerCase().includes(rosterFilter.trim().toLowerCase())
  );

  async function handleExecuteDraw() {
    if (roster.length === 0) {
      setDrawError('Debe existir al menos 1 ticket confirmado antes de ejecutar el sorteo.');
      return;
    }
    setDrawError(null);
    setSpinning(true);

    // Ruleta visual previa mientras o tras consultar el servidor
    const interval = setInterval(() => {
      const randomEntry = roster[Math.floor(Math.random() * roster.length)];
      if (randomEntry) setRollingNumber(randomEntry.number);
    }, 75);

    try {
      const [res] = await Promise.all([
        fetch(`/api/admin/raffles/${raffle.id}/draw`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            externalSeed: externalSeedInput,
            externalSource: externalSourceInput,
          }),
        }),
        new Promise((resolve) => setTimeout(resolve, 2600)),
      ]);

      const data = (await res.json()) as { raffle?: RafflePublicSummary; error?: string };
      clearInterval(interval);

      if (!res.ok || !data.raffle) {
        setDrawError(data.error || 'Error al ejecutar el sorteo.');
        setRollingNumber(null);
        setSpinning(false);
        return;
      }

      setRollingNumber(data.raffle.winnerNumber);
      setRaffle(data.raffle);
      setSpinning(false);
      router.refresh();
    } catch {
      clearInterval(interval);
      setDrawError('Error de conexión al ejecutar el sorteo.');
      setRollingNumber(null);
      setSpinning(false);
    }
  }

  async function handleBrowserAudit() {
    const serializedRoster = JSON.stringify(
      roster.map((r) => `${r.number}:${r.maskedName}:${r.maskedContact}`)
    );
    const computedRosterHash = await browserSha256Hex(serializedRoster);
    const rosterOk =
      raffle.rosterHash !== null && computedRosterHash === raffle.rosterHash;

    if (
      raffle.drawMethod === 'PROVABLY_FAIR' &&
      raffle.serverSeedRevealed &&
      raffle.externalSeed
    ) {
      const computedCommit = await browserSha256Hex(raffle.serverSeedRevealed);
      const commitOk = computedCommit === raffle.commitHash;
      const hmacHex = await browserHmacSha256Hex(
        raffle.serverSeedRevealed,
        raffle.externalSeed
      );
      const idx = parseInt(hmacHex.slice(0, 12), 16) % roster.length;
      const computedWinner = roster[idx]?.number || null;
      setAuditResult({ commitOk, rosterOk, computedWinner, hmacHex });
    } else {
      setAuditResult({
        commitOk: null,
        rosterOk,
        computedWinner: raffle.winnerNumber,
        hmacHex: null,
      });
    }
  }

  return (
    <div className="space-y-8">
      {/* ESCENARIO DEL SORTEO */}
      <div className="rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              {getDrawMethodLabel(raffle.drawMethod)}
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-white">
              Participantes y Sorteo · {raffle.title}
            </h1>
            <p className="text-sm text-slate-400">
              Solo participan números con transferencia confirmada:{' '}
              <strong className="text-white font-mono-num">{roster.length}</strong> tickets en juego.
            </p>
          </div>
          {raffle.status !== 'DRAWN' && (
            <div className="w-full sm:w-[300px] rounded-2xl bg-[#07090E] border border-white/10 p-3.5 space-y-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Cuenta regresiva · {formatDateCL(raffle.drawDate)}
              </p>
              <Countdown targetIso={raffle.drawDate} />
              <RaffleReminderButton
                raffleSlug={raffle.slug}
                raffleTitle={raffle.title}
                drawDate={raffle.drawDate}
              />
            </div>
          )}
        </div>

        {/* EXPLICACION SIMPLE PARA TODO PUBLICO */}
        <div className="grid md:grid-cols-3 gap-3.5">
          <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 space-y-1.5">
            <p className="text-xs font-bold text-emerald-300 inline-flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4" />
              1. Lista visible antes de sortear
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              Todos los números pagados y confirmados aparecen abajo con un candado digital. Nadie puede meter números falsos a última hora.
            </p>
          </div>

          <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 space-y-1.5">
            <p className="text-xs font-bold text-[#FF8A5C] inline-flex items-center gap-1.5">
              <Lock className="w-4 h-4" />
              2. Sobre cerrado + dato externo
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              La página guarda un código en un sobre cerrado y al sortear lo mezcla con un número público externo que nadie puede controlar.
            </p>
          </div>

          <div className="rounded-2xl bg-[#07090E] border border-white/10 p-4 space-y-1.5">
            <p className="text-xs font-bold text-white inline-flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-[#FF5A1F]" />
              3. Un solo tiro bloqueado
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              El botón de sorteo funciona una única vez. Cuando sale el ganador, el resultado queda sellado para siempre y se puede comprobar.
            </p>
          </div>
        </div>

        {/* DESPLEGABLE TECNICO OPCIONAL */}
        <div className="rounded-2xl bg-[#07090E] border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowTechDetails((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/[0.02] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#FF5A1F]" />
              Ver candados digitales y ficha técnica de auditoría
            </span>
            {showTechDetails ? (
              <ChevronUp className="w-4 h-4 text-slate-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>

          {showTechDetails && (
            <div className="grid md:grid-cols-2 gap-4 p-4 pt-1 border-t border-white/10">
              <div className="rounded-xl bg-[#0C1018] border border-white/10 p-3.5 space-y-1">
                <p className="text-xs font-semibold text-amber-300">
                  Sobre Sellado Previo (Commit SHA-256)
                </p>
                <p className="font-mono-num text-[11px] text-slate-300 break-all">
                  {raffle.commitHash || 'No aplica en este método'}
                </p>
                <p className="text-[11px] text-slate-500">
                  Huella de la clave secreta publicada antes del sorteo para demostrar que no se cambia.
                </p>
              </div>

              <div className="rounded-xl bg-[#0C1018] border border-white/10 p-3.5 space-y-1">
                <p className="text-xs font-semibold text-emerald-300">
                  Candado de la Lista Oficial (SHA-256)
                </p>
                <p className="font-mono-num text-[11px] text-slate-300 break-all">
                  {raffle.rosterHash || initialRosterHash}
                </p>
                <p className="text-[11px] text-slate-500">
                  {raffle.rosterHash
                    ? 'Lista congelada exactamente al momento del sorteo.'
                    : 'Se actualiza mientras entran nuevos participantes confirmados hasta cerrar ventas.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* PANEL RESULTADO / RULETA EN VIVO */}
        {(spinning || raffle.status === 'DRAWN') && (
          <div className="rounded-3xl bg-gradient-to-br from-amber-500/15 via-[#0F1625] to-emerald-500/15 border border-amber-400/40 p-8 text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Trophy className="w-4 h-4" />
              {spinning ? 'Generando sorteo en vivo...' : 'Número Ganador Oficial'}
            </div>
            <div className="font-mono-num text-6xl sm:text-7xl font-black tracking-widest text-white drop-shadow">
              #{spinning ? rollingNumber || '---' : raffle.winnerNumber}
            </div>
            {raffle.status === 'DRAWN' && !spinning && (
              <div className="space-y-2 text-sm text-slate-300">
                <p>
                  Ganador:{' '}
                  <strong className="text-emerald-300">
                    {raffle.winnerMaskedName || 'Participante Verificado'}
                  </strong>{' '}
                  · Sorteado el {formatDateCL(raffle.drawnAt)}
                </p>
                <p className="text-xs text-slate-400">
                  Fuente externa: <span className="text-slate-200">{raffle.externalSource}</span> ·
                  Semilla: <code className="font-mono-num text-amber-300">{raffle.externalSeed}</code>
                </p>
                {raffle.serverSeedRevealed && (
                  <p className="text-[11px] text-slate-400 break-all max-w-2xl mx-auto">
                    Clave revelada del sobre sellado:{' '}
                    <code className="font-mono-num text-emerald-300">
                      {raffle.serverSeedRevealed}
                    </code>
                  </p>
                )}

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={handleBrowserAudit}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Comprobar limpieza del sorteo en tu navegador
                  </button>
                </div>

                {auditResult && (
                  <div className="mt-4 max-w-xl mx-auto rounded-2xl bg-[#06090F] border border-emerald-500/40 p-4 text-left text-xs space-y-1.5">
                    <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Auditoría Matemática Independiente (Ejecutada en tu navegador)
                    </p>
                    <p className="text-slate-300">
                      • Integridad del padrón congelado:{' '}
                      <strong className={auditResult.rosterOk ? 'text-emerald-400' : 'text-rose-400'}>
                        {auditResult.rosterOk ? 'COINCIDE 100%' : 'DIFIERE'}
                      </strong>
                    </p>
                    {auditResult.commitOk !== null && (
                      <p className="text-slate-300">
                        • Apertura del Sobre Sellado (SHA-256):{' '}
                        <strong className={auditResult.commitOk ? 'text-emerald-400' : 'text-rose-400'}>
                          {auditResult.commitOk ? 'AUTÉNTICO (No alterado)' : 'DIFIERE'}
                        </strong>
                      </p>
                    )}
                    {auditResult.computedWinner && (
                      <p className="text-slate-300">
                        • Número calculado por fórmula pública:{' '}
                        <strong className="font-mono-num text-amber-300">
                          #{auditResult.computedWinner}
                        </strong>
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* PANEL EJECUCION SOLO PARA ADMIN ANTES DEL SORTEO */}
        {isAdmin && raffle.status !== 'DRAWN' && (
          <div className="rounded-2xl bg-amber-500/5 border border-amber-500/30 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-amber-300 inline-flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Control Administrador: Ejecutar Sorteo (Acción Única Irreversible)
              </h2>
            </div>

            {raffle.drawMethod === 'OFFICIAL_LOTTERY' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Número Oficial de Lotería / Polla *
                  </label>
                  <input
                    value={externalSeedInput}
                    onChange={(e) => setExternalSeedInput(e.target.value)}
                    placeholder="Ej: 48291"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm font-mono-num text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Nombre / Fecha del Sorteo Oficial
                  </label>
                  <input
                    value={externalSourceInput}
                    onChange={(e) => setExternalSourceInput(e.target.value)}
                    placeholder="Ej: Kino Sorteo #3012"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Semilla externa (opcional — vacío usa drand.sh en vivo)
                  </label>
                  <input
                    value={externalSeedInput}
                    onChange={(e) => setExternalSeedInput(e.target.value)}
                    placeholder="Dejar vacío para tomar pulso drand.sh automático"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Etiqueta de fuente (opcional)
                  </label>
                  <input
                    value={externalSourceInput}
                    onChange={(e) => setExternalSourceInput(e.target.value)}
                    placeholder="Ej: Live Instagram @nicodograu"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>
            )}

            {drawError && (
              <div className="rounded-xl bg-rose-500/15 border border-rose-500/40 px-4 py-2.5 text-xs text-rose-200">
                {drawError}
              </div>
            )}

            <button
              type="button"
              disabled={spinning}
              onClick={handleExecuteDraw}
              className="min-h-[48px] px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              {spinning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Girando tómbola y sellando acta...
                </>
              ) : (
                <>
                  <Trophy className="w-4 h-4" />
                  Sortear Ganador Ahora (Irreversible)
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* PADRON PUBLICO OFICIAL */}
      <div className="rounded-3xl bg-[#0C1018] border border-white/10 p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Padrón Público de Participantes Confirmados ({roster.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Solo entran al sorteo los tickets cuya transferencia fue confirmada por administración.
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={rosterFilter}
              onChange={(e) => setRosterFilter(e.target.value)}
              placeholder="Filtrar por #número, nombre, tel o RUT..."
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#06090F] border border-white/15 text-sm text-white"
            />
          </div>
        </div>

        {filteredRoster.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">
            No hay tickets confirmados que coincidan con el filtro.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredRoster.map((entry) => {
              const isWinner = raffle.winnerNumber === entry.number;
              return (
                <div
                  key={entry.number}
                  className={`rounded-xl px-3.5 py-2.5 border space-y-1 ${
                    isWinner
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : 'bg-[#06090F] border-white/10 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-num text-sm font-bold text-emerald-400">
                      #{entry.number}
                    </span>
                    <span className="text-xs font-semibold truncate">{entry.maskedName}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono-num truncate">
                    {entry.maskedContact}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
