'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  CreditCard,
  ExternalLink,
  Eye,
  Grid3X3,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  XCircle,
} from 'lucide-react';
import { RaffleFormModal } from '@/components/RaffleFormModal';
import { ReceiptReviewModal } from '@/components/ReceiptReviewModal';
import { formatCLP, formatDateCL, getStatusLabel } from '@/lib/format';
import type {
  BankAccountRecord,
  OrderStatus,
  OrderWithDetails,
  RafflePublicSummary,
  SafeUser,
} from '@/types/domain';

type AdminUserStat = SafeUser & {
  totalOrders: number;
  confirmedTickets: number;
  totalSpent: number;
};

interface AdminOccupiedNumber {
  number: string;
  status: 'RESERVED' | 'CONFIRMED';
  orderCode?: string;
  orderStatus?: OrderStatus;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
}

type AdminSection = 'ORDERS' | 'RAFFLES' | 'NUMBERS' | 'USERS' | 'BANKS';

export function AdminDashboardClient({
  initialOrders,
  initialRaffles,
  initialUsers,
  initialBanks,
  initialReminderCounts = {},
}: {
  initialOrders: OrderWithDetails[];
  initialRaffles: RafflePublicSummary[];
  initialUsers: AdminUserStat[];
  initialBanks: BankAccountRecord[];
  initialReminderCounts?: Record<string, number>;
}) {
  const router = useRouter();
  const [section, setSection] = useState<AdminSection>('ORDERS');

  const [orders, setOrders] = useState<OrderWithDetails[]>(initialOrders);
  const [raffles, setRaffles] = useState<RafflePublicSummary[]>(initialRaffles);
  const [users] = useState<AdminUserStat[]>(initialUsers);
  const [banks, setBanks] = useState<BankAccountRecord[]>(initialBanks);
  const [reminderCounts, setReminderCounts] =
    useState<Record<string, number>>(initialReminderCounts);
  const [notifyingRaffleId, setNotifyingRaffleId] = useState<string | null>(null);
  const [busyRaffleStatusId, setBusyRaffleStatusId] = useState<string | null>(null);

  // Filtros de pedidos
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('PENDING_REVIEW');
  const [raffleFilter, setRaffleFilter] = useState<string>('ALL');
  const [orderSearch, setOrderSearch] = useState('');
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);
  const [previewOrder, setPreviewOrder] = useState<OrderWithDetails | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Crear / Editar Rifa con Imagen Principal y Galeria
  const [raffleModalOpen, setRaffleModalOpen] = useState(false);
  const [editingRaffle, setEditingRaffle] = useState<RafflePublicSummary | null>(null);

  async function handleNotifyReminders(raffleId: string, raffleTitle: string) {
    const pendingCount = reminderCounts[raffleId] || 0;
    if (pendingCount === 0) {
      setFeedback(`No hay correos pendientes por avisar en "${raffleTitle}".`);
      return;
    }
    setNotifyingRaffleId(raffleId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/raffles/${raffleId}/notify-reminders`, {
        method: 'POST',
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        remainingPending?: number;
      };
      if (!res.ok) {
        setFeedback(data.error || 'No se pudieron enviar los correos de aviso.');
        return;
      }
      setFeedback(data.message || 'Avisos enviados correctamente.');
      if (typeof data.remainingPending === 'number') {
        setReminderCounts((prev) => ({ ...prev, [raffleId]: data.remainingPending! }));
      }
    } catch {
      setFeedback('Error de conexión al enviar los avisos.');
    } finally {
      setNotifyingRaffleId(null);
    }
  }

  // Auditoria de numeros por rifa
  const [auditRaffleId, setAuditRaffleId] = useState(initialRaffles[0]?.id || '');
  const [auditNumbers, setAuditNumbers] = useState<AdminOccupiedNumber[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditSearch, setAuditSearch] = useState('');
  const [auditStatusFilter, setAuditStatusFilter] = useState<'ALL' | 'CONFIRMED' | 'RESERVED'>('ALL');

  // Buscador de usuarios
  const [userSearch, setUserSearch] = useState('');

  // Nueva cuenta bancaria
  const [showBankForm, setShowBankForm] = useState(false);
  const [bkName, setBkName] = useState('');
  const [bkType, setBkType] = useState('Cuenta Corriente');
  const [bkNumber, setBkNumber] = useState('');
  const [bkHolder, setBkHolder] = useState('');
  const [bkRut, setBkRut] = useState('');
  const [bkEmail, setBkEmail] = useState('');

  const kpis = useMemo(() => {
    const pendingReview = orders.filter((o) => o.status === 'PENDING_REVIEW');
    const awaitingProof = orders.filter((o) => o.status === 'AWAITING_PROOF');
    const confirmed = orders.filter((o) => o.status === 'CONFIRMED');
    const rejected = orders.filter((o) => o.status === 'REJECTED');
    const expired = orders.filter((o) => o.status === 'EXPIRED');
    return {
      pendingReviewCount: pendingReview.length,
      pendingReviewAmount: pendingReview.reduce((a, o) => a + o.totalAmount, 0),
      awaitingProofCount: awaitingProof.length,
      confirmedCount: confirmed.length,
      confirmedAmount: confirmed.reduce((a, o) => a + o.totalAmount, 0),
      rejectedCount: rejected.length,
      expiredCount: expired.length,
      activeRafflesCount: raffles.filter((r) => r.status === 'ACTIVE').length,
    };
  }, [orders, raffles]);

  const scopedOrders = useMemo(() => {
    if (raffleFilter === 'ALL') return orders;
    return orders.filter((o) => o.raffleId === raffleFilter);
  }, [orders, raffleFilter]);

  const statusCounts: Record<OrderStatus | 'ALL', number> = useMemo(
    () => ({
      PENDING_REVIEW: scopedOrders.filter((o) => o.status === 'PENDING_REVIEW').length,
      AWAITING_PROOF: scopedOrders.filter((o) => o.status === 'AWAITING_PROOF').length,
      CONFIRMED: scopedOrders.filter((o) => o.status === 'CONFIRMED').length,
      REJECTED: scopedOrders.filter((o) => o.status === 'REJECTED').length,
      EXPIRED: scopedOrders.filter((o) => o.status === 'EXPIRED').length,
      ALL: scopedOrders.length,
    }),
    [scopedOrders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return scopedOrders.filter((o) => {
      if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        (o.transferReference || '').toLowerCase().includes(q) ||
        o.user.name.toLowerCase().includes(q) ||
        o.user.email.toLowerCase().includes(q) ||
        o.user.phone.toLowerCase().includes(q) ||
        (o.user.rut || '').toLowerCase().includes(q) ||
        o.tickets.some((t) => t.number.toLowerCase().includes(q))
      );
    });
  }, [orderSearch, scopedOrders, statusFilter]);

  const reviewableOrders = useMemo(
    () => filteredOrders.filter((o) => Boolean(o.receiptUrl)),
    [filteredOrders]
  );

  const previewIndex = useMemo(() => {
    if (!previewOrder) return -1;
    return reviewableOrders.findIndex((o) => o.id === previewOrder.id);
  }, [previewOrder, reviewableOrders]);

  const filteredAuditNumbers = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditNumbers.filter((n) => {
      if (auditStatusFilter !== 'ALL' && n.status !== auditStatusFilter) return false;
      if (!q) return true;
      return (
        n.number.includes(q) ||
        (n.orderCode || '').toLowerCase().includes(q) ||
        (n.userName || '').toLowerCase().includes(q) ||
        (n.userPhone || '').toLowerCase().includes(q)
      );
    });
  }, [auditNumbers, auditSearch, auditStatusFilter]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        (u.rut || '').toLowerCase().includes(q)
    );
  }, [userSearch, users]);

  async function refreshOrdersAndRaffles() {
    const [oRes, rRes] = await Promise.all([
      fetch('/api/admin/orders'),
      fetch('/api/raffles?all=1'),
    ]);
    if (oRes.ok) {
      const oData = (await oRes.json()) as { orders: OrderWithDetails[] };
      setOrders(oData.orders);
    }
    if (rRes.ok) {
      const rData = (await rRes.json()) as { raffles: RafflePublicSummary[] };
      setRaffles(rData.raffles);
    }
    router.refresh();
  }

  async function handleConfirmOrder(orderId: string, customNote?: string) {
    setBusyOrderId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/confirm`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminNote: customNote?.trim() || 'Transferencia confirmada por administración.',
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || 'Error al confirmar pedido.');
      } else {
        setFeedback('Pedido y números confirmados oficialmente.');
        setPreviewOrder(null);
        await refreshOrdersAndRaffles();
      }
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleRejectOrder(orderId: string, customNote?: string) {
    const reason =
      customNote !== undefined
        ? customNote.trim() || 'Transferencia no validada en cartola.'
        : window.prompt(
            'Motivo del rechazo (se liberarán todos los números reservados):',
            'Transferencia no recibida en cartola'
          );
    if (reason === null) return;

    setBusyOrderId(orderId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminNote: reason }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || 'Error al rechazar pedido.');
      } else {
        setFeedback('Pedido rechazado y números liberados automáticamente.');
        setPreviewOrder(null);
        await refreshOrdersAndRaffles();
      }
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handleRaffleStatusChange(raffleId: string, status: RafflePublicSummary['status']) {
    setBusyRaffleStatusId(raffleId);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/raffles/${raffleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setFeedback(data.error || 'No se pudo actualizar el estado de la rifa.');
        return;
      }
      const effectHint =
        status === 'PAUSED'
          ? ' (oculta del inicio y compras en pausa)'
          : status === 'CLOSED'
            ? ' (movida a Ventas Cerradas · Por Sortear)'
            : ' (visible y abierta para compras)';
      setFeedback(`Estado actualizado a ${getStatusLabel(status)}${effectHint}.`);
      await refreshOrdersAndRaffles();
    } catch {
      setFeedback('Error de conexión al cambiar el estado de la rifa.');
    } finally {
      setBusyRaffleStatusId(null);
    }
  }

  async function loadAuditNumbers(raffleId: string) {
    setAuditRaffleId(raffleId);
    setAuditLoading(true);
    try {
      const res = await fetch(`/api/admin/raffles/${raffleId}`);
      if (res.ok) {
        const data = (await res.json()) as { occupied: AdminOccupiedNumber[] };
        setAuditNumbers(data.occupied);
      }
    } finally {
      setAuditLoading(false);
    }
  }

  async function handleCreateBank(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/admin/banks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bankName: bkName,
        accountType: bkType,
        accountNumber: bkNumber,
        holderName: bkHolder,
        holderRut: bkRut,
        email: bkEmail,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { bank: BankAccountRecord };
      setBanks((prev) => [data.bank, ...prev]);
      setShowBankForm(false);
      setBkName('');
      setBkNumber('');
      setBkHolder('');
      setBkRut('');
      setBkEmail('');
      setFeedback('Cuenta bancaria agregada correctamente.');
    }
  }

  const navItems: Array<{
    id: AdminSection;
    label: string;
    icon: typeof Clock;
    badge?: number;
    highlight?: boolean;
  }> = [
    {
      id: 'ORDERS',
      label: 'Pedidos y Pagos',
      icon: CreditCard,
      badge: kpis.pendingReviewCount,
      highlight: kpis.pendingReviewCount > 0,
    },
    {
      id: 'RAFFLES',
      label: 'Rifas y Sorteos',
      icon: Trophy,
      badge: raffles.length,
    },
    {
      id: 'NUMBERS',
      label: 'Mapa de Números',
      icon: Grid3X3,
    },
    {
      id: 'USERS',
      label: 'Usuarios',
      icon: Users,
      badge: users.length,
    },
    {
      id: 'BANKS',
      label: 'Cuentas Bancarias',
      icon: Building2,
      badge: banks.length,
    },
  ];

  const sectionTitleMap: Record<AdminSection, { title: string; subtitle: string }> = {
    ORDERS: {
      title: 'Bandeja de Pedidos y Transferencias',
      subtitle: 'Revisa comprobantes, valida abonos y libera o confirma números en 1 clic.',
    },
    RAFFLES: {
      title: 'Gestor Multi-Rifa Independiente',
      subtitle: 'Crea nuevas rifas en paralelo, sube su galería de fotos o entra al sorteador.',
    },
    NUMBERS: {
      title: 'Auditoría de Números por Rifa',
      subtitle: 'Consulta qué participante tiene reservado o confirmado cada número.',
    },
    USERS: {
      title: 'Base de Datos de Usuarios',
      subtitle: 'Historial de compradores registrados, tickets confirmados y total abonado.',
    },
    BANKS: {
      title: 'Cuentas Bancarias Receptoras',
      subtitle: 'Administra los datos de transferencia visibles en el checkout.',
    },
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* SIDEBAR DE NAVEGACION OPERATIVA */}
      <aside className="lg:col-span-3 lg:sticky lg:top-22 rounded-3xl bg-[#0D1118] border border-white/10 p-4 space-y-5">
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5A1F] to-[#E11D48] flex items-center justify-center text-white shrink-0 shadow-md shadow-[#FF5A1F]/25">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-white truncate">
              Centro Operativo
            </p>
            <p className="text-[11px] text-slate-400 truncate">Admin · nicodograu.cl</p>
          </div>
        </div>

        <nav
          className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-2"
          aria-label="Secciones de administración"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  if (item.id === 'NUMBERS' && auditNumbers.length === 0 && auditRaffleId) {
                    void loadAuditNumbers(auditRaffleId);
                  }
                }}
                className={`w-full min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white shadow-md shadow-[#FF5A1F]/20'
                    : 'bg-[#07090E] lg:bg-transparent border border-white/10 lg:border-transparent text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono-num text-[11px] font-bold ${
                      active
                        ? 'bg-black/25 text-white'
                        : item.highlight
                          ? 'bg-[#FF5A1F]/20 text-[#FF8A5C] border border-[#FF5A1F]/40'
                          : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="pt-3 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => {
              setEditingRaffle(null);
              setRaffleModalOpen(true);
            }}
            className="w-full min-h-[42px] px-3.5 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-bold text-xs inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Crear Nueva Rifa
          </button>
          <p className="text-[11px] text-slate-400 text-center leading-snug px-1">
            Modo 100% transparente: sin asignación manual de números.
          </p>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <div className="lg:col-span-9 space-y-6">
        {/* KPIS ATAJOS DIRECTOS */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
          <button
            type="button"
            onClick={() => {
              setSection('ORDERS');
              setRaffleFilter('ALL');
              setStatusFilter('PENDING_REVIEW');
            }}
            className="text-left rounded-2xl bg-[#FF5A1F]/10 hover:bg-[#FF5A1F]/15 border border-[#FF5A1F]/40 p-4 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-bold text-[#FF8A5C] uppercase tracking-wider">
              Por Confirmar
            </p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
              {kpis.pendingReviewCount}
            </p>
            <p className="text-[11px] text-orange-200/80 mt-0.5 font-mono-num">
              {formatCLP(kpis.pendingReviewAmount)} en revisión
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('ORDERS');
              setRaffleFilter('ALL');
              setStatusFilter('AWAITING_PROOF');
            }}
            className="text-left rounded-2xl bg-[#0D1118] hover:bg-white/[0.04] border border-white/10 p-4 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-bold text-sky-300 uppercase tracking-wider">
              Esperando Pago
            </p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
              {kpis.awaitingProofCount}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Reservas con reloj</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection('ORDERS');
              setRaffleFilter('ALL');
              setStatusFilter('CONFIRMED');
            }}
            className="text-left rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/35 p-4 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">
              Confirmado
            </p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
              {formatCLP(kpis.confirmedAmount)}
            </p>
            <p className="text-[11px] text-emerald-300/80 mt-0.5">
              {kpis.confirmedCount} pedidos aprobados
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSection('RAFFLES')}
            className="text-left rounded-2xl bg-[#0D1118] hover:bg-white/[0.04] border border-white/10 p-4 transition-colors cursor-pointer"
          >
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Rifas Activas
            </p>
            <p className="font-mono-num text-2xl sm:text-3xl font-bold text-white mt-1">
              {kpis.activeRafflesCount}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">{raffles.length} totales</p>
          </button>
        </div>

        {/* ENCABEZADO DE SECCION ACTIVA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div>
            <h1 className="font-display text-2xl font-bold text-white">
              {sectionTitleMap[section].title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {sectionTitleMap[section].subtitle}
            </p>
          </div>
        </div>

        {feedback && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/40 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between">
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="text-xs underline cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* SECCION 1: BANDEJA DE PEDIDOS */}
        {section === 'ORDERS' && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#0D1118] border border-white/10 p-3.5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['PENDING_REVIEW', 'Por Confirmar'],
                    ['AWAITING_PROOF', 'Esperando Comprobante'],
                    ['CONFIRMED', 'Confirmados'],
                    ['REJECTED', 'Rechazados'],
                    ['EXPIRED', 'Expirados'],
                    ['ALL', 'Todos'],
                  ] as const
                ).map(([st, label]) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      statusFilter === st
                        ? 'bg-white text-slate-950'
                        : 'bg-[#07090E] border border-white/10 text-slate-300 hover:text-white'
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`font-mono-num text-[10px] px-1.5 py-0.5 rounded-full ${
                        statusFilter === st
                          ? 'bg-slate-950/15 text-slate-950'
                          : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {statusCounts[st]}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-12 gap-2.5">
                <select
                  value={raffleFilter}
                  onChange={(e) => setRaffleFilter(e.target.value)}
                  className="sm:col-span-5 h-10 px-3 rounded-xl bg-[#07090E] border border-white/15 text-xs text-white"
                >
                  <option value="ALL">Todas las rifas</option>
                  {raffles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>

                <div className="relative sm:col-span-5">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Buscar orden, cliente, RUT o #ticket..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#07090E] border border-white/15 text-xs text-white"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => void refreshOrdersAndRaffles()}
                  className="sm:col-span-2 h-10 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Actualizar
                </button>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#0D1118] border border-white/10 p-10 text-center space-y-3">
                <p className="text-sm text-slate-400">
                  No hay pedidos en este filtro
                  {raffleFilter !== 'ALL' ? ' para la rifa seleccionada.' : '.'}
                </p>
                {raffleFilter !== 'ALL' && (
                  <button
                    type="button"
                    onClick={() => {
                      setRaffleFilter('ALL');
                      setStatusFilter('ALL');
                    }}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    Ver pedidos de todas las rifas
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-2xl bg-[#0D1118] border border-white/10 overflow-hidden">
                {/* Cabecera compacta solo en desktop */}
                <div className="hidden md:grid md:grid-cols-12 gap-3 px-4 py-2.5 bg-[#080B12] border-b border-white/10 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <div className="col-span-3">Pedido / Estado</div>
                  <div className="col-span-2">Comprador</div>
                  <div className="col-span-3">Rifa / Tickets</div>
                  <div className="col-span-1 text-right">Monto</div>
                  <div className="col-span-3 text-right">Acciones</div>
                </div>

                <div className="divide-y divide-white/5">
                  {filteredOrders.map((order) => {
                    const isExpanded = expandedOrderId === order.id;
                    const buyerDigits = (order.user.phone || '').replace(/[^0-9]/g, '');
                    const waPhone =
                      buyerDigits.length >= 8
                        ? buyerDigits.startsWith('56')
                          ? buyerDigits
                          : buyerDigits.length === 9
                            ? `56${buyerDigits}`
                            : buyerDigits
                        : '';
                    const waMsg = `${String.fromCodePoint(0x1f44b)} Hola ${order.user.name}, te escribo desde nicodograu.cl por tu pedido ${order.orderCode}.`;

                    return (
                      <div key={order.id} className="hover:bg-white/[0.02] transition-colors">
                        <div className="p-3.5 md:px-4 md:py-3 grid md:grid-cols-12 gap-2.5 md:gap-3 md:items-center">
                          {/* Pedido / Estado */}
                          <div className="md:col-span-3 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono-num text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-white font-bold">
                                {order.orderCode}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  order.status === 'CONFIRMED'
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                    : order.status === 'PENDING_REVIEW'
                                      ? 'bg-[#FF5A1F]/20 text-[#FF8A5C] border border-[#FF5A1F]/40'
                                      : order.status === 'AWAITING_PROOF'
                                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                }`}
                              >
                                {getStatusLabel(order.status)}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-1 truncate">
                              {formatDateCL(order.createdAt)}
                              {order.transferReference ? ` · Op: ${order.transferReference}` : ''}
                            </p>
                          </div>

                          {/* Comprador */}
                          <div className="md:col-span-2 min-w-0">
                            <p className="text-xs font-bold text-white truncate">{order.user.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {order.user.phone || order.user.email}
                            </p>
                          </div>

                          {/* Rifa / Cantidad */}
                          <div className="md:col-span-3 min-w-0">
                            <p className="text-xs font-medium text-slate-200 truncate">
                              {order.raffle.title}
                            </p>
                            <button
                              type="button"
                              onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                              className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF8A5C] hover:text-orange-300 cursor-pointer"
                            >
                              {order.ticketCount} {order.ticketCount === 1 ? 'ticket' : 'tickets'}
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          {/* Monto */}
                          <div className="md:col-span-1 flex md:block items-center justify-between md:text-right">
                            <span className="md:hidden text-[11px] text-slate-400">Monto</span>
                            <p className="font-mono-num text-sm font-bold text-[#FF7A45]">
                              {formatCLP(order.totalAmount)}
                            </p>
                          </div>

                          {/* Acciones */}
                          <div className="md:col-span-3 flex items-center md:justify-end gap-1.5 flex-nowrap shrink-0">
                            {order.receiptUrl && (
                              <button
                                type="button"
                                onClick={() => setPreviewOrder(order)}
                                title="Revisar comprobante"
                                className="h-8 px-2.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/15 text-[11px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                              >
                                {!order.receiptUrl.toLowerCase().endsWith('.pdf') ? (
                                  <img
                                    src={order.receiptUrl}
                                    alt="Miniatura"
                                    className="w-4 h-4 rounded object-cover border border-white/20"
                                  />
                                ) : (
                                  <Eye className="w-3.5 h-3.5 text-[#FF7A45]" />
                                )}
                                <span className="md:hidden lg:inline">Ver</span>
                              </button>
                            )}

                            {order.status === 'PENDING_REVIEW' && (
                              <button
                                type="button"
                                disabled={busyOrderId === order.id}
                                onClick={() => handleConfirmOrder(order.id)}
                                title="Confirmar pago"
                                className="h-8 px-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                {busyOrderId === order.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Check className="w-3.5 h-3.5" />
                                )}
                                <span className="md:hidden">Confirmar</span>
                              </button>
                            )}

                            {(order.status === 'PENDING_REVIEW' ||
                              order.status === 'AWAITING_PROOF') && (
                              <button
                                type="button"
                                disabled={busyOrderId === order.id}
                                onClick={() => handleRejectOrder(order.id)}
                                title={
                                  order.status === 'PENDING_REVIEW'
                                    ? 'Rechazar y liberar'
                                    : 'Liberar reserva'
                                }
                                className="h-8 px-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/40 text-rose-200 inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span className="md:hidden text-[11px] font-semibold">
                                  {order.status === 'PENDING_REVIEW' ? 'Rechazar' : 'Liberar'}
                                </span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Panel expandible con detalles completos y números */}
                        {isExpanded && (
                          <div className="px-4 pb-4 pt-2 bg-[#07090E]/70 border-t border-white/5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300">
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                <span className="inline-flex items-center gap-1">
                                  <Mail className="w-3 h-3 text-slate-500" /> {order.user.email}
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="w-3 h-3 text-slate-500" /> {order.user.phone}
                                </span>
                                {order.user.rut && (
                                  <span className="font-mono-num">RUT: {order.user.rut}</span>
                                )}
                                {order.bankAccount && (
                                  <span className="text-slate-400">
                                    Banco: {order.bankAccount.bankName}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {waPhone && (
                                  <a
                                    href={`https://api.whatsapp.com/send?phone=${waPhone}&text=${encodeURIComponent(waMsg)}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 rounded-lg bg-[#1FA855]/20 hover:bg-[#1FA855]/35 border border-[#1FA855]/40 text-emerald-300 font-semibold"
                                  >
                                    WhatsApp
                                  </a>
                                )}
                                <Link
                                  href={`/pedido/${order.orderCode}`}
                                  target="_blank"
                                  className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center gap-1"
                                >
                                  Pedido <ExternalLink className="w-3 h-3 opacity-70" />
                                </Link>
                              </div>
                            </div>

                            {order.adminNote && (
                              <p className="text-[11px] text-amber-200/90 bg-amber-500/10 border border-amber-500/25 rounded-lg px-3 py-1.5">
                                <strong>Nota:</strong> {order.adminNote}
                              </p>
                            )}

                            {order.tickets.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {order.tickets.map((t) => (
                                  <span
                                    key={t.id}
                                    className={`px-2 py-0.5 rounded-md font-mono-num text-xs font-bold border ${
                                      t.status === 'CONFIRMED'
                                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                        : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                    }`}
                                  >
                                    #{t.number}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECCION 2: GESTOR MULTI-RIFA */}
        {section === 'RAFFLES' && (
          <div className="space-y-4">
            {raffles.map((r) => {
              const totalTaken = r.confirmedCount + r.reservedCount;
              const pct = Math.min(100, Math.round((totalTaken / r.totalTickets) * 100));
              const confirmedPct = Math.min(
                100,
                Math.round((r.confirmedCount / r.totalTickets) * 100)
              );
              return (
                <div
                  key={r.id}
                  className="rounded-2xl bg-[#0D1118] border border-white/10 p-4 sm:p-5 flex flex-col md:flex-row gap-5 items-stretch"
                >
                  <div className="md:w-52 aspect-[16/10] rounded-xl overflow-hidden bg-[#07090E] border border-white/10 shrink-0">
                    <img
                      src={r.prizeImageUrl || '/images/brand/logo-nicodograu.webp'}
                      alt={r.title}
                      className={`w-full h-full ${
                        !r.prizeImageUrl || r.prizeImageUrl.includes('/logo-nicodograu')
                          ? 'object-contain p-4'
                          : 'object-cover'
                      }`}
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                              r.status === 'ACTIVE'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : r.status === 'DRAWN'
                                  ? 'bg-[#FF5A1F]/25 text-orange-200'
                                  : 'bg-white/10 text-slate-300'
                            }`}
                          >
                            {getStatusLabel(r.status)}
                          </span>
                          {r.isFeatured && (
                            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FF5A1F]/20 text-[#FF8A5C]">
                              Destacada
                            </span>
                          )}
                          <span className="font-mono-num text-xs text-[#FF7A45] font-bold">
                            {formatCLP(r.ticketPrice)} c/u
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-white mt-2">
                          {r.title}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {r.totalTickets} números · Sorteo: {formatDateCL(r.drawDate)}
                        </p>
                      </div>

                      <Link
                        href={`/rifa/${r.slug}`}
                        className="p-2 rounded-lg bg-white/5 text-slate-300 hover:text-white"
                        title="Abrir página pública"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-300 font-mono-num">
                        <span>
                          {r.confirmedCount} confirmados · {r.reservedCount} por confirmar ·{' '}
                          {r.availableCount} libres
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/5 overflow-hidden flex">
                        <div className="bg-emerald-500" style={{ width: `${confirmedPct}%` }} />
                        <div
                          className="bg-[#FF5A1F]"
                          style={{ width: `${Math.max(0, pct - confirmedPct)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRaffle(r);
                            setRaffleModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-semibold hover:bg-white/15 inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#FF7A45]" />
                          Editar / Fotos
                        </button>
                        {r.status !== 'DRAWN' && (
                          <>
                            <button
                              type="button"
                              disabled={r.status === 'ACTIVE' || busyRaffleStatusId === r.id}
                              onClick={() => handleRaffleStatusChange(r.id, 'ACTIVE')}
                              title="Visible en el inicio y abierta para compras"
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                r.status === 'ACTIVE'
                                  ? 'bg-emerald-500 text-slate-950 cursor-default'
                                  : 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 cursor-pointer disabled:opacity-50'
                              }`}
                            >
                              {r.status === 'ACTIVE' ? 'Activa' : 'Activar'}
                            </button>
                            <button
                              type="button"
                              disabled={r.status === 'PAUSED' || busyRaffleStatusId === r.id}
                              onClick={() => handleRaffleStatusChange(r.id, 'PAUSED')}
                              title="Oculta del inicio y compras en pausa"
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                r.status === 'PAUSED'
                                  ? 'bg-slate-200 text-slate-950 cursor-default'
                                  : 'bg-white/5 text-slate-300 hover:bg-white/15 cursor-pointer disabled:opacity-50'
                              }`}
                            >
                              {r.status === 'PAUSED' ? 'Pausada' : 'Pausar'}
                            </button>
                            <button
                              type="button"
                              disabled={r.status === 'CLOSED' || busyRaffleStatusId === r.id}
                              onClick={() => handleRaffleStatusChange(r.id, 'CLOSED')}
                              title="Cierra ventas y la mueve a Ventas Cerradas · Por Sortear"
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                r.status === 'CLOSED'
                                  ? 'bg-amber-400 text-slate-950 cursor-default'
                                  : 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 cursor-pointer disabled:opacity-50'
                              }`}
                            >
                              {r.status === 'CLOSED' ? 'Cerrada' : 'Cerrar Ventas'}
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={notifyingRaffleId === r.id}
                          onClick={() => handleNotifyReminders(r.id, r.title)}
                          className="px-2.5 py-1.5 rounded-lg bg-sky-500/15 text-sky-300 text-xs font-semibold hover:bg-sky-500/25 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          {notifyingRaffleId === r.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Bell className="w-3.5 h-3.5" />
                          )}
                          Avisar ({reminderCounts[r.id] || 0})
                        </button>
                      </div>

                      <Link
                        href={`/sorteo/${r.slug}`}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] hover:brightness-110 text-white font-bold text-xs inline-flex items-center gap-1.5"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        {r.status === 'DRAWN' ? `Ganador #${r.winnerNumber}` : 'Ir al Sorteador'}
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SECCION 3: AUDITORIA DE NUMEROS */}
        {section === 'NUMBERS' && (
          <div className="rounded-2xl bg-[#0D1118] border border-white/10 p-5 space-y-4">
            {/* Fila 1: Selector de Rifa a ancho completo */}
            <div className="rounded-xl bg-[#07090E] border border-white/10 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="audit-raffle-select"
                  className="text-[11px] font-bold uppercase tracking-wider text-[#FF8A5C]"
                >
                  Rifa seleccionada para auditoría
                </label>
                <button
                  type="button"
                  onClick={() => void loadAuditNumbers(auditRaffleId)}
                  className="text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Actualizar
                </button>
              </div>
              <select
                id="audit-raffle-select"
                value={auditRaffleId}
                onChange={(e) => void loadAuditNumbers(e.target.value)}
                className="w-full h-12 px-3.5 rounded-xl bg-[#0D1118] border border-white/15 text-sm font-semibold text-white"
              >
                {raffles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title} ({getStatusLabel(r.status)} · {r.confirmedCount + r.reservedCount}/
                    {r.totalTickets} ocupados)
                  </option>
                ))}
              </select>
            </div>

            {/* Fila 2: Filtro de estado + Buscador */}
            <div className="grid sm:grid-cols-2 gap-3">
              <select
                value={auditStatusFilter}
                onChange={(e) =>
                  setAuditStatusFilter(e.target.value as 'ALL' | 'CONFIRMED' | 'RESERVED')
                }
                className="h-11 px-3.5 rounded-xl bg-[#07090E] border border-white/15 text-xs sm:text-sm text-white"
              >
                <option value="ALL">Todos los ocupados ({auditNumbers.length})</option>
                <option value="CONFIRMED">
                  Solo Confirmados ({auditNumbers.filter((n) => n.status === 'CONFIRMED').length})
                </option>
                <option value="RESERVED">
                  Solo Por Confirmar ({auditNumbers.filter((n) => n.status === 'RESERVED').length})
                </option>
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Buscar #número, orden o nombre..."
                  className="w-full h-11 pl-9 pr-3.5 rounded-xl bg-[#07090E] border border-white/15 text-xs sm:text-sm text-white"
                />
              </div>
            </div>

            {auditLoading ? (
              <div className="py-12 text-center text-slate-400 text-sm">Cargando números...</div>
            ) : filteredAuditNumbers.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No hay números ocupados que coincidan con ese filtro.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3 max-h-[540px] overflow-y-auto pr-1">
                {filteredAuditNumbers.map((item) => (
                  <div
                    key={item.number}
                    className="rounded-xl bg-[#07090E] border border-white/10 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-base font-bold text-white">
                          #{item.number}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.status === 'CONFIRMED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-[#FF5A1F]/20 text-[#FF8A5C]'
                          }`}
                        >
                          {item.status === 'CONFIRMED' ? 'Confirmado' : 'Por Confirmar'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 mt-1 truncate">{item.userName}</p>
                      <p className="text-[11px] text-slate-400 truncate">{item.userPhone}</p>
                    </div>
                    <span className="font-mono-num text-xs text-slate-400 shrink-0">
                      {item.orderCode}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SECCION 4: USUARIOS */}
        {section === 'USERS' && (
          <div className="rounded-2xl bg-[#0D1118] border border-white/10 p-5 space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Buscar usuario por nombre, correo, WhatsApp o RUT..."
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#07090E] border border-white/15 text-xs text-white"
              />
            </div>

            {/* Tarjetas limpias en movil */}
            <div className="md:hidden space-y-2.5">
              {filteredUsers.map((u) => (
                <div
                  key={u.id}
                  className="rounded-xl bg-[#07090E] border border-white/10 p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-white text-sm">{u.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.role === 'ADMIN'
                          ? 'bg-[#FF5A1F]/20 text-[#FF8A5C]'
                          : 'bg-white/10 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </div>
                  <p className="text-slate-300 break-all">{u.email}</p>
                  <p className="text-slate-400">
                    {u.phone} {u.rut ? `· RUT ${u.rut}` : ''}
                  </p>
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono-num">
                    <span className="text-slate-400">{u.totalOrders} pedidos</span>
                    <span className="text-emerald-300">{u.confirmedTickets} tickets</span>
                    <span className="text-[#FF7A45] font-bold">{formatCLP(u.totalSpent)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400">
                    <th className="pb-3 pr-4">Usuario</th>
                    <th className="pb-3 pr-4">Contacto / RUT</th>
                    <th className="pb-3 pr-4">Rol</th>
                    <th className="pb-3 pr-4">Pedidos</th>
                    <th className="pb-3 pr-4">Confirmados</th>
                    <th className="pb-3">Total Abonado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{u.name}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {u.email} · {u.phone} {u.rut ? `· ${u.rut}` : ''}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            u.role === 'ADMIN'
                              ? 'bg-[#FF5A1F]/20 text-[#FF8A5C]'
                              : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 pr-4 font-mono-num">{u.totalOrders}</td>
                      <td className="py-3 pr-4 font-mono-num text-emerald-300">
                        {u.confirmedTickets}
                      </td>
                      <td className="py-3 font-mono-num text-[#FF7A45] font-bold">
                        {formatCLP(u.totalSpent)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SECCION 5: CUENTAS BANCARIAS */}
        {section === 'BANKS' && (
          <div className="rounded-2xl bg-[#0D1118] border border-white/10 p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-400">
                Cada rifa puede usar una cuenta receptora específica o la cuenta principal activa.
              </p>
              <button
                type="button"
                onClick={() => setShowBankForm((v) => !v)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A1F] to-[#E11D48] text-white font-bold text-xs cursor-pointer"
              >
                {showBankForm ? 'Cancelar' : '+ Agregar Cuenta Bancaria'}
              </button>
            </div>

            {showBankForm && (
              <form
                onSubmit={handleCreateBank}
                className="grid sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#07090E] border border-white/10"
              >
                <input
                  required
                  placeholder="Banco (ej: Santander)"
                  value={bkName}
                  onChange={(e) => setBkName(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="Tipo (ej: Cuenta Corriente)"
                  value={bkType}
                  onChange={(e) => setBkType(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="N° de Cuenta"
                  value={bkNumber}
                  onChange={(e) => setBkNumber(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="Titular"
                  value={bkHolder}
                  onChange={(e) => setBkHolder(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <input
                  required
                  placeholder="RUT Titular"
                  value={bkRut}
                  onChange={(e) => setBkRut(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <input
                  required
                  type="email"
                  placeholder="Email de aviso"
                  value={bkEmail}
                  onChange={(e) => setBkEmail(e.target.value)}
                  className="h-10 px-3 rounded-lg bg-[#0D1118] border border-white/15 text-xs text-white"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 h-10 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Guardar Cuenta Bancaria
                </button>
              </form>
            )}

            <div className="grid sm:grid-cols-2 gap-3.5">
              {banks.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl bg-[#07090E] border border-white/10 p-4 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-white text-sm">{b.bankName}</p>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                      {b.accountType}
                    </span>
                  </div>
                  <p className="font-mono-num text-base font-bold text-[#FF7A45]">
                    {b.accountNumber}
                  </p>
                  <p className="text-slate-300">
                    {b.holderName} · RUT {b.holderRut}
                  </p>
                  <p className="text-slate-400">{b.email}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* VISOR DE CONCILIACION DE COMPROBANTE */}
      <ReceiptReviewModal
        order={previewOrder}
        busy={Boolean(previewOrder && busyOrderId === previewOrder.id)}
        currentIndex={previewIndex >= 0 ? previewIndex : undefined}
        totalCount={reviewableOrders.length}
        onPrev={
          reviewableOrders.length > 1 && previewIndex >= 0
            ? () => {
                const nextIdx =
                  (previewIndex - 1 + reviewableOrders.length) % reviewableOrders.length;
                setPreviewOrder(reviewableOrders[nextIdx]);
              }
            : undefined
        }
        onNext={
          reviewableOrders.length > 1 && previewIndex >= 0
            ? () => {
                const nextIdx = (previewIndex + 1) % reviewableOrders.length;
                setPreviewOrder(reviewableOrders[nextIdx]);
              }
            : undefined
        }
        onClose={() => setPreviewOrder(null)}
        onConfirm={handleConfirmOrder}
        onReject={handleRejectOrder}
      />

      {/* MODAL CREAR / EDITAR RIFA CON FOTOS */}
      <RaffleFormModal
        open={raffleModalOpen}
        editingRaffle={editingRaffle}
        banks={banks}
        onClose={() => setRaffleModalOpen(false)}
        onSaved={async (msg) => {
          setFeedback(msg);
          await refreshOrdersAndRaffles();
        }}
      />
    </div>
  );
}
