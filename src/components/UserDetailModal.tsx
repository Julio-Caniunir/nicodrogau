'use client';

import { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  Copy,
  KeyRound,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  X,
} from 'lucide-react';
import { formatCLP, formatDateCL } from '@/lib/format';
import type { SafeUser } from '@/types/domain';

export type AdminUserDetail = SafeUser & {
  totalOrders: number;
  confirmedTickets: number;
  totalSpent: number;
};

function buildDirectWhatsAppUrl(phone: string, name: string): string | null {
  const digits = phone.replace(/[^0-9]/g, '');
  if (digits.length < 8) return null;
  const wave = String.fromCodePoint(0x1f44b);
  const text = `${wave} Hola ${name.trim()}, te escribimos desde el equipo de nicodograu.cl.`;
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(text)}`;
}

export function UserDetailModal({
  user,
  isSuperAdmin,
  currentUserId,
  busy,
  onClose,
  onToggleRole,
  onManagePassword,
  onDelete,
}: {
  user: AdminUserDetail | null;
  isSuperAdmin: boolean;
  currentUserId: string;
  busy: boolean;
  onClose: () => void;
  onToggleRole: (user: AdminUserDetail) => void;
  onManagePassword: (user: AdminUserDetail) => void;
  onDelete: (user: AdminUserDetail) => void;
}) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | 'rut' | null>(null);

  useEffect(() => {
    if (!user) return;
    setCopiedField(null);
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, user]);

  if (!user) return null;

  const initials = user.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');
  const avatarClass =
    user.role === 'SUPERADMIN'
      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
      : user.role === 'ADMIN'
        ? 'bg-[#FF5A1F]/20 border-[#FF5A1F]/40 text-[#FF8A5C]'
        : 'bg-white/10 border-white/15 text-slate-300';
  const roleBadgeClass =
    user.role === 'SUPERADMIN'
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
      : user.role === 'ADMIN'
        ? 'bg-[#FF5A1F]/15 text-[#FF8A5C] border-[#FF5A1F]/35'
        : 'bg-white/5 text-slate-300 border-white/15';

  const canChangeRole = isSuperAdmin && user.role !== 'SUPERADMIN' && user.id !== currentUserId;
  const waUrl = buildDirectWhatsAppUrl(user.phone, user.name);

  async function handleCopy(field: 'email' | 'phone' | 'rut', value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      // Ignorar si el navegador bloquea el portapapeles
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Ficha de ${user.name}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-2xl sm:rounded-3xl bg-[#0C1018] border border-white/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera */}
        <div className="px-5 py-4 border-b border-white/10 bg-[#090C12] flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center font-display text-sm font-bold shrink-0 ${avatarClass}`}
            >
              {initials || 'U'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-white truncate">
                  {user.name}
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[10px] font-bold tracking-wide whitespace-nowrap ${roleBadgeClass}`}
                >
                  {user.role === 'SUPERADMIN' && <ShieldCheck className="w-3 h-3" />}
                  {user.role}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-0.5">
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold border whitespace-nowrap ${
                    user.emailVerifiedAt
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                  }`}
                >
                  {user.emailVerifiedAt ? 'Verificado' : 'Sin verificar'}
                </span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="shrink-0 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Resumen KPI */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Pedidos
              </p>
              <p className="font-mono-num text-lg font-bold text-white mt-0.5">
                {user.totalOrders}
              </p>
            </div>
            <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Tickets
              </p>
              <p className="font-mono-num text-lg font-bold text-emerald-300 mt-0.5">
                {user.confirmedTickets}
              </p>
            </div>
            <div className="rounded-2xl bg-[#07090E] border border-white/10 p-3 text-center">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Total
              </p>
              <p className="font-mono-num text-base sm:text-lg font-bold text-[#FF7A45] mt-0.5 truncate">
                {formatCLP(user.totalSpent)}
              </p>
            </div>
          </div>

          {/* Datos de contacto */}
          <div className="rounded-2xl bg-[#07090E] border border-white/10 divide-y divide-white/5">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    Correo electrónico
                  </p>
                  <p className="text-xs sm:text-sm text-slate-100 break-all">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopy('email', user.email)}
                className="shrink-0 h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    Copiar
                  </>
                )}
              </button>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    Teléfono / WhatsApp
                  </p>
                  <p className="text-xs sm:text-sm text-slate-100 font-mono-num">{user.phone}</p>
                </div>
              </div>
              <div className="shrink-0 flex items-center gap-1.5">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir chat en WhatsApp"
                    className="h-8 px-2.5 rounded-lg bg-[#1FA855]/20 hover:bg-[#1FA855]/30 border border-[#1FA855]/40 text-[11px] font-semibold text-emerald-300 inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3 h-3" />
                    WA
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => void handleCopy('phone', user.phone)}
                  className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedField === 'phone' ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </button>
              </div>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0 flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-slate-500 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                    RUT
                  </p>
                  <p className="text-xs sm:text-sm text-slate-100 font-mono-num">
                    {user.rut || 'No informado'}
                  </p>
                </div>
              </div>
              {user.rut && (
                <button
                  type="button"
                  onClick={() => void handleCopy('rut', user.rut!)}
                  className="shrink-0 h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-semibold text-slate-300 inline-flex items-center gap-1 cursor-pointer"
                >
                  {copiedField === 'rut' ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Copiar
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="px-4 py-3 flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-slate-500 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                  Registrado el
                </p>
                <p className="text-xs sm:text-sm text-slate-200">{formatDateCL(user.createdAt)}</p>
              </div>
            </div>
          </div>

          {/* Acciones de gestión */}
          {isSuperAdmin ? (
            <div className="space-y-2.5">
              <div className={`grid gap-2.5 ${canChangeRole ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                {canChangeRole && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onToggleRole(user)}
                    className="h-11 px-4 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-bold text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <UserCog className="w-4 h-4 shrink-0" />
                    {user.role === 'ADMIN' ? 'Quitar permiso Admin' : 'Ascender a Admin'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onManagePassword(user)}
                  className="h-11 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-bold text-amber-200 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-4 h-4 shrink-0" />
                  Gestionar contraseña
                </button>
              </div>
              {canChangeRole && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onDelete(user)}
                  className="w-full h-10 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/35 text-xs font-bold text-rose-300 inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4 shrink-0" />
                  Eliminar usuario
                </button>
              )}
            </div>
          ) : (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
