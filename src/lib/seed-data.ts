import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { generateServerSeed, sha256Hex } from '@/lib/crypto';
import type {
  BankAccountRecord,
  NewsletterSubscriberRecord,
  OrderRecord,
  RafflePackRecord,
  RaffleRecord,
  RaffleReminderRecord,
  TicketRecord,
  UserRecord,
} from '@/types/domain';

export interface LocalDatabaseState {
  users: UserRecord[];
  bankAccounts: BankAccountRecord[];
  raffles: RaffleRecord[];
  packs: RafflePackRecord[];
  orders: OrderRecord[];
  tickets: TicketRecord[];
  reminders?: RaffleReminderRecord[];
  newsletter?: NewsletterSubscriberRecord[];
}

export async function buildInitialSeed(): Promise<LocalDatabaseState> {
  const now = new Date();
  const nowIso = now.toISOString();
  const in7Days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const in14Days = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();

  const adminId = crypto.randomUUID();
  const demoUserId = crypto.randomUUID();
  const bankId = crypto.randomUUID();
  const bankId2 = crypto.randomUUID();
  const bankId3 = crypto.randomUUID();
  const raffle1Id = crypto.randomUUID();
  const raffle2Id = crypto.randomUUID();

  const adminPass = process.env.ADMIN_PASSWORD || 'NicoAdmin2026!';
  const adminHash = await bcrypt.hash(adminPass, 10);
  const demoUserHash = await bcrypt.hash('Cliente2026!', 10);

  const seed1 = generateServerSeed();
  const seed2 = generateServerSeed();

  const adminUser: UserRecord = {
    id: adminId,
    name: process.env.ADMIN_NAME || 'Nico Dograu Admin',
    email: (process.env.ADMIN_EMAIL || 'admin@nicodograu.cl').toLowerCase(),
    phone: '+56953298592',
    rut: '20.207.790-0',
    passwordHash: adminHash,
    role: 'SUPERADMIN',
    createdAt: nowIso,
  };

  const bankAccounts: BankAccountRecord[] = [
    {
      id: bankId,
      bankName: 'BancoEstado',
      accountType: 'CuentaRUT (Cuenta Vista)',
      accountNumber: '20.207.790',
      holderName: 'Nicolás Joseph Cavieres Peña',
      holderRut: '20.207.790-0',
      email: 'nicolas.cavieres1999@gmail.com',
      isActive: true,
      createdAt: nowIso,
    },
    {
      id: bankId2,
      bankName: 'BCI / MACHBANK',
      accountType: 'Cuenta Corriente',
      accountNumber: '777920207790',
      holderName: 'Nicolás Joseph Cavieres Peña',
      holderRut: '20.207.790-0',
      email: 'nicolas.cavieres1999@gmail.com',
      isActive: true,
      createdAt: nowIso,
    },
    {
      id: bankId3,
      bankName: 'Banco Santander',
      accountType: 'Cuenta Corriente',
      accountNumber: '000027098460',
      holderName: 'Nicolás Joseph Cavieres Peña',
      holderRut: '20.207.790-0',
      email: 'nicolas.cavieres1999@gmail.com',
      isActive: true,
      createdAt: nowIso,
    },
  ];

  if (process.env.NODE_ENV === 'production' && process.env.SEED_DEMO_DATA !== 'true') {
    return {
      users: [adminUser],
      bankAccounts,
      raffles: [],
      packs: [],
      orders: [],
      tickets: [],
      reminders: [],
    };
  }

  const users: UserRecord[] = [
    adminUser,
    {
      id: demoUserId,
      name: 'Matías Rojas',
      email: 'cliente@nicodograu.cl',
      phone: '+56987654321',
      rut: '18.432.110-5',
      passwordHash: demoUserHash,
      role: 'USER',
      createdAt: nowIso,
    },
  ];

  const raffles: RaffleRecord[] = [
    {
      id: raffle1Id,
      slug: 'sorteo-ktm-duke-do-grau-2026',
      title: 'KTM Duke Edición Do Grau + $1.000.000 en Efectivo',
      subtitle: 'Gran Sorteo Principal · 1.000 números únicos (000 al 999)',
      description:
        'Llévate la KTM Duke negra/naranja protagonista de la sesión oficial Nico Dograu + $1.000.000 directo a tu cuenta. Participa por transferencia bancaria con reserva instantánea, verificación pública y sorteo transparente bajo sistema de Sobre Sellado.',
      prizeImageUrl: '/images/garage/studio-side-1.webp',
      galleryImages: [
        '/images/garage/studio-side-1.webp',
        '/images/garage/hero-front.webp',
        '/images/garage/studio-side-2.webp',
        '/images/garage/wheelie-road-1.webp',
        '/images/garage/wheelie-road-2.webp',
        '/images/garage/wheelie-sunset.webp',
      ],
      ticketPrice: 5000,
      totalTickets: 1000,
      numberPadding: 3,
      selectionMode: 'BOTH',
      reservationMinutes: 30,
      status: 'ACTIVE',
      drawDate: in7Days,
      bankAccountId: bankId,
      drawMethod: 'PROVABLY_FAIR',
      commitHash: sha256Hex(seed1),
      serverSeed: seed1,
      serverSeedRevealed: null,
      externalSeed: null,
      externalSource: null,
      rosterHash: null,
      winnerNumber: null,
      winnerUserId: null,
      drawnAt: null,
      isFeatured: true,
      createdAt: nowIso,
    },
    {
      id: raffle2Id,
      slug: 'pack-stunt-equipamiento-pro-2026',
      title: 'Pack Stunt Urbano + $500.000 en Efectivo',
      subtitle: 'Rifa Paralela Activa · 500 números únicos (000 al 499)',
      description:
        'Segunda rifa corriendo en simultáneo de forma independiente. Casco certificado, protecciones completas, indumentaria oficial Nico Dograu y $500.000 en efectivo. Compra packs promocionales o elige tus números favoritos en la grilla.',
      prizeImageUrl: '/images/garage/wheelie-road-2.webp',
      galleryImages: [
        '/images/garage/wheelie-road-2.webp',
        '/images/garage/wheelie-road-1.webp',
      ],
      ticketPrice: 3000,
      totalTickets: 500,
      numberPadding: 3,
      selectionMode: 'BOTH',
      reservationMinutes: 30,
      status: 'ACTIVE',
      drawDate: in14Days,
      bankAccountId: bankId,
      drawMethod: 'PROVABLY_FAIR',
      commitHash: sha256Hex(seed2),
      serverSeed: seed2,
      serverSeedRevealed: null,
      externalSeed: null,
      externalSource: null,
      rosterHash: null,
      winnerNumber: null,
      winnerUserId: null,
      drawnAt: null,
      isFeatured: false,
      createdAt: nowIso,
    },
  ];

  const packs: RafflePackRecord[] = [
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      label: '1 Ticket',
      quantity: 1,
      price: 5000,
      isFeatured: false,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      label: 'Pack 3 Tickets',
      quantity: 3,
      price: 13500,
      isFeatured: false,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      label: 'Pack 5 Tickets',
      quantity: 5,
      price: 20000,
      isFeatured: true,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      label: 'Pack 10 Tickets',
      quantity: 10,
      price: 38000,
      isFeatured: false,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle2Id,
      label: '1 Ticket',
      quantity: 1,
      price: 3000,
      isFeatured: false,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle2Id,
      label: 'Pack 5 Tickets',
      quantity: 5,
      price: 12000,
      isFeatured: true,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle2Id,
      label: 'Pack 10 Tickets',
      quantity: 10,
      price: 22000,
      isFeatured: false,
    },
  ];

  // Orden de ejemplo confirmada + orden pendiente de revision para probar el panel admin de inmediato
  const confirmedOrderId = crypto.randomUUID();
  const pendingOrderId = crypto.randomUUID();

  const orders: OrderRecord[] = [
    {
      id: confirmedOrderId,
      orderCode: 'ND-DEMO01',
      userId: demoUserId,
      raffleId: raffle1Id,
      ticketCount: 3,
      totalAmount: 13500,
      status: 'CONFIRMED',
      receiptUrl: null,
      transferReference: 'TRF-884120',
      adminNote: 'Transferencia verificada en cartola BancoEstado.',
      expiresAt: null,
      confirmedAt: nowIso,
      confirmedById: adminId,
      createdAt: nowIso,
    },
    {
      id: pendingOrderId,
      orderCode: 'ND-REV002',
      userId: demoUserId,
      raffleId: raffle1Id,
      ticketCount: 2,
      totalAmount: 10000,
      status: 'PENDING_REVIEW',
      receiptUrl: '/images/sample-receipt.svg',
      transferReference: 'OP-991042',
      adminNote: null,
      expiresAt: null,
      confirmedAt: null,
      confirmedById: null,
      createdAt: nowIso,
    },
  ];

  const tickets: TicketRecord[] = [
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      orderId: confirmedOrderId,
      userId: demoUserId,
      number: '007',
      status: 'CONFIRMED',
      createdAt: nowIso,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      orderId: confirmedOrderId,
      userId: demoUserId,
      number: '114',
      status: 'CONFIRMED',
      createdAt: nowIso,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      orderId: confirmedOrderId,
      userId: demoUserId,
      number: '777',
      status: 'CONFIRMED',
      createdAt: nowIso,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      orderId: pendingOrderId,
      userId: demoUserId,
      number: '245',
      status: 'RESERVED',
      createdAt: nowIso,
    },
    {
      id: crypto.randomUUID(),
      raffleId: raffle1Id,
      orderId: pendingOrderId,
      userId: demoUserId,
      number: '512',
      status: 'RESERVED',
      createdAt: nowIso,
    },
  ];

  return { users, bankAccounts, raffles, packs, orders, tickets, reminders: [] };
}
