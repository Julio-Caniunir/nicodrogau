import crypto from 'node:crypto';
import type mysql from 'mysql2/promise';
import { hashPassword, sanitizeUser } from '@/lib/auth';
import { normalizeUserRole } from '@/lib/roles';
import {
  computeProvablyFairIndex,
  formatTicketNumber,
  generateOrderCode,
  generateServerSeed,
  maskParticipantName,
  maskPhoneOrRut,
  sha256Hex,
} from '@/lib/crypto';
import { withLocalDbRead, withLocalDbWrite } from '@/lib/db-local';
import { ensureMysqlSeeded } from '@/lib/db-mysql';
import { slugify } from '@/lib/format';
import { getMysqlPool, isMysqlConfigured } from '@/lib/mysql';
import type {
  BankAccountRecord,
  DrawMethod,
  NewsletterSubscriberRecord,
  OrderRecord,
  OrderStatus,
  OrderWithDetails,
  PublicRosterEntry,
  RafflePackRecord,
  RafflePublicSummary,
  RaffleRecord,
  RaffleReminderRecord,
  RaffleSelectionMode,
  RaffleStatus,
  UserRole,
  SafeUser,
  TicketRecord,
  UserRecord,
} from '@/types/domain';

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Date) return val.toISOString();
  return new Date(String(val)).toISOString();
}

function toIsoOrNull(val: unknown): string | null {
  if (!val) return null;
  if (val instanceof Date) return val.toISOString();
  return new Date(String(val)).toISOString();
}

function mapUserRow(r: mysql.RowDataPacket): UserRecord {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    rut: r.rut ? String(r.rut) : null,
    passwordHash: String(r.password_hash),
    role: normalizeUserRole(String(r.role)),
    emailVerifiedAt: toIsoOrNull(r.email_verified_at),
    createdAt: toIso(r.created_at),
  };
}

function mapBankRow(r: mysql.RowDataPacket): BankAccountRecord {
  return {
    id: String(r.id),
    bankName: String(r.bank_name),
    accountType: String(r.account_type),
    accountNumber: String(r.account_number),
    holderName: String(r.holder_name),
    holderRut: String(r.holder_rut),
    email: String(r.email),
    isActive: Boolean(r.is_active),
    createdAt: toIso(r.created_at),
  };
}

function parseGalleryJson(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((v): v is string => typeof v === 'string');
  try {
    const parsed = JSON.parse(String(raw));
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

function mapRaffleRow(r: mysql.RowDataPacket): RaffleRecord {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle),
    description: String(r.description),
    prizeImageUrl: r.prize_image_url ? String(r.prize_image_url) : null,
    galleryImages: parseGalleryJson(r.gallery_images),
    ticketPrice: Number(r.ticket_price),
    totalTickets: Number(r.total_tickets),
    numberPadding: Number(r.number_padding),
    selectionMode: r.selection_mode as RaffleSelectionMode,
    reservationMinutes: Number(r.reservation_minutes),
    status: r.status as RaffleStatus,
    startsAt: toIsoOrNull(r.starts_at),
    drawDate: toIso(r.draw_date),
    bankAccountId: r.bank_account_id ? String(r.bank_account_id) : null,
    drawMethod: r.draw_method as DrawMethod,
    commitHash: r.commit_hash ? String(r.commit_hash) : null,
    serverSeed: r.server_seed ? String(r.server_seed) : null,
    serverSeedRevealed: r.server_seed_revealed ? String(r.server_seed_revealed) : null,
    externalSeed: r.external_seed ? String(r.external_seed) : null,
    externalSource: r.external_source ? String(r.external_source) : null,
    rosterHash: r.roster_hash ? String(r.roster_hash) : null,
    winnerNumber: r.winner_number ? String(r.winner_number) : null,
    winnerUserId: r.winner_user_id ? String(r.winner_user_id) : null,
    drawnAt: toIsoOrNull(r.drawn_at),
    isFeatured: Boolean(r.is_featured),
    createdAt: toIso(r.created_at),
  };
}

function mapPackRow(r: mysql.RowDataPacket): RafflePackRecord {
  return {
    id: String(r.id),
    raffleId: String(r.raffle_id),
    label: String(r.label),
    quantity: Number(r.quantity),
    price: Number(r.price),
    isFeatured: Boolean(r.is_featured),
  };
}

function mapOrderRow(r: mysql.RowDataPacket): OrderRecord {
  return {
    id: String(r.id),
    orderCode: String(r.order_code),
    userId: String(r.user_id),
    raffleId: String(r.raffle_id),
    ticketCount: Number(r.ticket_count),
    totalAmount: Number(r.total_amount),
    status: r.status as OrderStatus,
    receiptUrl: r.receipt_url ? String(r.receipt_url) : null,
    transferReference: r.transfer_reference ? String(r.transfer_reference) : null,
    adminNote: r.admin_note ? String(r.admin_note) : null,
    expiresAt: toIsoOrNull(r.expires_at),
    confirmedAt: toIsoOrNull(r.confirmed_at),
    confirmedById: r.confirmed_by_id ? String(r.confirmed_by_id) : null,
    createdAt: toIso(r.created_at),
  };
}

function mapTicketRow(r: mysql.RowDataPacket): TicketRecord {
  return {
    id: String(r.id),
    raffleId: String(r.raffle_id),
    orderId: String(r.order_id),
    userId: String(r.user_id),
    number: String(r.number),
    status: r.status === 'CONFIRMED' ? 'CONFIRMED' : 'RESERVED',
    createdAt: toIso(r.created_at),
  };
}

function pickRandomAvailableNumbers(
  totalTickets: number,
  padding: number,
  occupiedSet: Set<string>,
  quantity: number
): string[] {
  const available: string[] = [];
  for (let i = 0; i < totalTickets; i += 1) {
    const formatted = formatTicketNumber(i, padding);
    if (!occupiedSet.has(formatted)) {
      available.push(formatted);
    }
  }
  if (available.length < quantity) {
    throw new Error(
      `Solo quedan ${available.length} números disponibles en esta rifa (solicitaste ${quantity}).`
    );
  }
  // Fisher-Yates parcial criptografico
  for (let i = 0; i < quantity; i += 1) {
    const swapIdx = i + crypto.randomInt(0, available.length - i);
    const tmp = available[i];
    available[i] = available[swapIdx];
    available[swapIdx] = tmp;
  }
  return available.slice(0, quantity).sort();
}

function computeWinnerFromConfirmed(
  raffle: RaffleRecord,
  confirmedTickets: TicketRecord[],
  externalSeedInput: string,
  externalSourceInput: string
): {
  winnerTicket: TicketRecord;
  externalSeed: string;
  externalSource: string;
  serverSeedRevealed: string | null;
} {
  const sorted = [...confirmedTickets].sort((a, b) => a.number.localeCompare(b.number));
  if (sorted.length === 0) {
    throw new Error('No hay tickets confirmados para realizar el sorteo.');
  }

  if (raffle.drawMethod === 'OFFICIAL_LOTTERY') {
    const digits = externalSeedInput.replace(/\D/g, '');
    if (!digits) {
      throw new Error('Debes ingresar el número oficial de la lotería externa.');
    }
    const suffix = digits.slice(-raffle.numberPadding).padStart(raffle.numberPadding, '0');
    const exactMatch = sorted.find((t) => t.number === suffix);
    const winnerTicket = exactMatch || sorted[parseInt(digits, 10) % sorted.length];
    return {
      winnerTicket,
      externalSeed: externalSeedInput.trim(),
      externalSource: externalSourceInput.trim() || 'Lotería Oficial Externa',
      serverSeedRevealed: null,
    };
  }

  if (raffle.drawMethod === 'LIVE_LOCK') {
    const idx = crypto.randomInt(0, sorted.length);
    return {
      winnerTicket: sorted[idx],
      externalSeed: externalSeedInput.trim() || `LIVE-${new Date().toISOString()}`,
      externalSource: externalSourceInput.trim() || 'Tómbola Web Única en Vivo (CSPRNG)',
      serverSeedRevealed: null,
    };
  }

  // PROVABLY_FAIR
  const serverSeed = raffle.serverSeed || generateServerSeed();
  const externalSeed = externalSeedInput.trim() || crypto.randomBytes(16).toString('hex');
  const { index } = computeProvablyFairIndex(serverSeed, externalSeed, sorted.length);
  return {
    winnerTicket: sorted[index],
    externalSeed,
    externalSource: externalSourceInput.trim() || 'Semilla Externa Verificable',
    serverSeedRevealed: serverSeed,
  };
}

function buildPublicSummary(
  raffle: RaffleRecord,
  packs: RafflePackRecord[],
  bankAccounts: BankAccountRecord[],
  tickets: TicketRecord[],
  users: UserRecord[]
): RafflePublicSummary {
  const rTickets = tickets.filter((t) => t.raffleId === raffle.id);
  const confirmedCount = rTickets.filter((t) => t.status === 'CONFIRMED').length;
  const reservedCount = rTickets.filter((t) => t.status === 'RESERVED').length;
  const winnerUser = raffle.winnerUserId
    ? users.find((u) => u.id === raffle.winnerUserId)
    : undefined;

  const { serverSeed: _hidden, ...rest } = raffle;
  return {
    ...rest,
    packs: packs.filter((p) => p.raffleId === raffle.id).sort((a, b) => a.quantity - b.quantity),
    bankAccount:
      bankAccounts.find((b) => b.id === raffle.bankAccountId) ||
      bankAccounts.find((b) => b.isActive) ||
      null,
    confirmedCount,
    reservedCount,
    availableCount: Math.max(0, raffle.totalTickets - confirmedCount - reservedCount),
    winnerMaskedName: winnerUser ? maskParticipantName(winnerUser.name) : null,
  };
}

declare global {
  // eslint-disable-next-line no-var
  var __lastExpirySweepMs: number | undefined;
}

export async function releaseExpiredOrders(force = false): Promise<number> {
  const nowMs = Date.now();
  if (!force && nowMs - (globalThis.__lastExpirySweepMs || 0) < 5000) {
    return 0;
  }
  globalThis.__lastExpirySweepMs = nowMs;
  const now = new Date(nowMs);

  if (!isMysqlConfigured()) {
    const hasExpired = await withLocalDbRead((state) =>
      state.orders.some(
        (o) =>
          o.status === 'AWAITING_PROOF' &&
          o.expiresAt &&
          new Date(o.expiresAt).getTime() <= nowMs
      )
    );
    if (!hasExpired) return 0;

    return withLocalDbWrite((state) => {
      const expiredIds = new Set<string>();
      for (const order of state.orders) {
        if (
          order.status === 'AWAITING_PROOF' &&
          order.expiresAt &&
          new Date(order.expiresAt).getTime() <= nowMs
        ) {
          order.status = 'EXPIRED';
          expiredIds.add(order.id);
        }
      }
      if (expiredIds.size > 0) {
        state.tickets = state.tickets.filter((t) => !expiredIds.has(t.orderId));
      }
      return expiredIds.size;
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [checkRows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT id FROM orders WHERE status = 'AWAITING_PROOF' AND expires_at IS NOT NULL AND expires_at <= ? LIMIT 1`,
    [now]
  );
  if (checkRows.length === 0) return 0;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [expiredRows] = await conn.query<mysql.RowDataPacket[]>(
      `SELECT id FROM orders WHERE status = 'AWAITING_PROOF' AND expires_at IS NOT NULL AND expires_at <= ? FOR UPDATE`,
      [now]
    );
    if (expiredRows.length === 0) {
      await conn.commit();
      return 0;
    }
    const ids = expiredRows.map((r) => String(r.id));
    const placeholders = ids.map(() => '?').join(',');
    await conn.execute(`DELETE FROM tickets WHERE order_id IN (${placeholders})`, ids);
    await conn.execute(
      `UPDATE orders SET status = 'EXPIRED' WHERE id IN (${placeholders})`,
      ids
    );
    await conn.commit();
    return ids.length;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getUserByEmail(email: string): Promise<UserRecord | null> {
  const clean = email.trim().toLowerCase();
  if (!isMysqlConfigured()) {
    return withLocalDbRead(
      (state) => state.users.find((u) => u.email.toLowerCase() === clean) || null
    );
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1',
    [clean]
  );
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function getUserById(id: string): Promise<UserRecord | null> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => state.users.find((u) => u.id === id) || null);
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ? mapUserRow(rows[0]) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  phone: string;
  rut?: string | null;
  password: string;
  emailVerified?: boolean;
}): Promise<SafeUser> {
  const email = input.email.trim().toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const nowIso = new Date().toISOString();
  const newUser: UserRecord = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    rut: input.rut?.trim() || null,
    passwordHash,
    role: 'USER',
    emailVerifiedAt: input.emailVerified ? nowIso : null,
    createdAt: nowIso,
  };

  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error('Ya existe una cuenta registrada con ese correo.');
      }
      state.users.push(newUser);
      return sanitizeUser(newUser);
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const existing = await getUserByEmail(email);
  if (existing) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }
  await pool.execute(
    `INSERT INTO users (id, name, email, phone, rut, password_hash, role, email_verified_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newUser.id,
      newUser.name,
      newUser.email,
      newUser.phone,
      newUser.rut,
      newUser.passwordHash,
      newUser.role,
      newUser.emailVerifiedAt ? new Date(newUser.emailVerifiedAt) : null,
      new Date(newUser.createdAt),
    ]
  );
  return sanitizeUser(newUser);
}

export async function markUserEmailVerified(userId: string): Promise<SafeUser | null> {
  const now = new Date();
  const nowIso = now.toISOString();
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) return null;
      if (!target.emailVerifiedAt) target.emailVerifiedAt = nowIso;
      return sanitizeUser(target);
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  await pool.execute(
    'UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?',
    [now, userId]
  );
  const updated = await getUserById(userId);
  return updated ? sanitizeUser(updated) : null;
}

export async function listBankAccounts(): Promise<BankAccountRecord[]> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => [...state.bankAccounts]);
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM bank_accounts ORDER BY created_at DESC'
  );
  return rows.map(mapBankRow);
}

export async function createBankAccount(input: {
  bankName: string;
  accountType: string;
  accountNumber: string;
  holderName: string;
  holderRut: string;
  email: string;
}): Promise<BankAccountRecord> {
  const account: BankAccountRecord = {
    id: crypto.randomUUID(),
    bankName: input.bankName.trim(),
    accountType: input.accountType.trim(),
    accountNumber: input.accountNumber.trim(),
    holderName: input.holderName.trim(),
    holderRut: input.holderRut.trim(),
    email: input.email.trim(),
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      state.bankAccounts.unshift(account);
      return account;
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  await pool.execute(
    `INSERT INTO bank_accounts (id, bank_name, account_type, account_number, holder_name, holder_rut, email, is_active, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      account.id,
      account.bankName,
      account.accountType,
      account.accountNumber,
      account.holderName,
      account.holderRut,
      account.email,
      new Date(account.createdAt),
    ]
  );
  return account;
}

export async function activateScheduledRaffles(): Promise<number> {
  const now = new Date();
  const nowMs = now.getTime();
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      let count = 0;
      for (const r of state.raffles) {
        if (r.status === 'DRAFT' && r.startsAt && new Date(r.startsAt).getTime() <= nowMs) {
          r.status = 'ACTIVE';
          r.startsAt = null;
          count += 1;
        }
      }
      return count;
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [res] = await pool.execute<mysql.ResultSetHeader>(
    "UPDATE raffles SET status = 'ACTIVE', starts_at = NULL WHERE status = 'DRAFT' AND starts_at IS NOT NULL AND starts_at <= ?",
    [now]
  );
  return res.affectedRows || 0;
}

export async function listRaffles(includeNonPublic = false): Promise<RafflePublicSummary[]> {
  await Promise.all([releaseExpiredOrders(), activateScheduledRaffles()]);
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const list = state.raffles
        .filter((r) => includeNonPublic || (r.status !== 'DRAFT' && r.status !== 'PAUSED'))
        .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.createdAt.localeCompare(a.createdAt));
      return list.map((r) =>
        buildPublicSummary(r, state.packs, state.bankAccounts, state.tickets, state.users)
      );
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [raffleRows] = await pool.query<mysql.RowDataPacket[]>(
    includeNonPublic
      ? 'SELECT * FROM raffles ORDER BY is_featured DESC, created_at DESC'
      : "SELECT * FROM raffles WHERE status NOT IN ('DRAFT', 'PAUSED') ORDER BY is_featured DESC, created_at DESC"
  );
  if (raffleRows.length === 0) return [];
  const [packRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM raffle_packs');
  const [bankRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM bank_accounts');
  const [countRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT raffle_id, status, COUNT(*) AS cnt FROM tickets GROUP BY raffle_id, status'
  );

  const rafflesList = raffleRows.map(mapRaffleRow);
  const winnerIds = Array.from(
    new Set(rafflesList.map((r) => r.winnerUserId).filter((id): id is string => Boolean(id)))
  );
  const winnerMap = new Map<string, string>();
  if (winnerIds.length > 0) {
    const placeholders = winnerIds.map(() => '?').join(',');
    const [wRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT id, name FROM users WHERE id IN (${placeholders})`,
      winnerIds
    );
    for (const w of wRows) winnerMap.set(String(w.id), String(w.name));
  }

  const packs = packRows.map(mapPackRow);
  const banks = bankRows.map(mapBankRow);
  const countMap = new Map<string, { confirmed: number; reserved: number }>();
  for (const row of countRows) {
    const rid = String(row.raffle_id);
    const entry = countMap.get(rid) || { confirmed: 0, reserved: 0 };
    if (row.status === 'CONFIRMED') entry.confirmed += Number(row.cnt);
    else entry.reserved += Number(row.cnt);
    countMap.set(rid, entry);
  }

  return rafflesList.map((r) => {
    const counts = countMap.get(r.id) || { confirmed: 0, reserved: 0 };
    const { serverSeed: _hidden, ...rest } = r;
    return {
      ...rest,
      packs: packs.filter((p) => p.raffleId === r.id).sort((a, b) => a.quantity - b.quantity),
      bankAccount:
        banks.find((b) => b.id === r.bankAccountId) || banks.find((b) => b.isActive) || null,
      confirmedCount: counts.confirmed,
      reservedCount: counts.reserved,
      availableCount: Math.max(0, r.totalTickets - counts.confirmed - counts.reserved),
      winnerMaskedName:
        r.winnerUserId && winnerMap.has(r.winnerUserId)
          ? maskParticipantName(winnerMap.get(r.winnerUserId)!)
          : null,
    };
  });
}

export async function getRaffleBySlug(slug: string): Promise<RafflePublicSummary | null> {
  await releaseExpiredOrders();
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const raffle = state.raffles.find((r) => r.slug === slug);
      if (!raffle) return null;
      return buildPublicSummary(
        raffle,
        state.packs,
        state.bankAccounts,
        state.tickets,
        state.users
      );
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [raffleRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffles WHERE slug = ? LIMIT 1',
    [slug]
  );
  if (!raffleRows[0]) return null;
  const raffle = mapRaffleRow(raffleRows[0]);
  const [packRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffle_packs WHERE raffle_id = ?',
    [raffle.id]
  );
  const [bankRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM bank_accounts');
  const [ticketRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM tickets WHERE raffle_id = ?',
    [raffle.id]
  );
  const [userRows] = raffle.winnerUserId
    ? await pool.query<mysql.RowDataPacket[]>('SELECT * FROM users WHERE id = ?', [
        raffle.winnerUserId,
      ])
    : [[] as mysql.RowDataPacket[]];

  return buildPublicSummary(
    raffle,
    packRows.map(mapPackRow),
    bankRows.map(mapBankRow),
    ticketRows.map(mapTicketRow),
    userRows.map(mapUserRow)
  );
}

export async function getRaffleById(id: string): Promise<RaffleRecord | null> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => state.raffles.find((r) => r.id === id) || null);
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffles WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] ? mapRaffleRow(rows[0]) : null;
}

export async function createRaffle(input: {
  title: string;
  subtitle: string;
  description: string;
  prizeImageUrl?: string | null;
  galleryImages?: string[];
  ticketPrice: number;
  totalTickets: number;
  selectionMode: RaffleSelectionMode;
  reservationMinutes: number;
  status: RaffleStatus;
  startsAt?: string | null;
  drawDate: string;
  bankAccountId: string | null;
  drawMethod: DrawMethod;
  isFeatured: boolean;
  packs: Array<{ label: string; quantity: number; price: number; isFeatured?: boolean }>;
}): Promise<RafflePublicSummary> {
  const baseSlug = slugify(input.title) || 'rifa';
  const uniqueSlug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
  const padding = Math.max(2, String(Math.max(0, input.totalTickets - 1)).length);
  const serverSeed = generateServerSeed();
  const commitHash = sha256Hex(serverSeed);
  const raffleId = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  const cleanGallery = Array.from(
    new Set(
      [input.prizeImageUrl, ...(input.galleryImages || [])]
        .map((v) => v?.trim() || '')
        .filter(Boolean)
    )
  );
  const mainImg =
    input.prizeImageUrl?.trim() || cleanGallery[0] || '/images/brand/logo-nicodograu.webp';

  const parsedStartsAt = input.startsAt ? new Date(input.startsAt) : null;
  const isFutureStart =
    parsedStartsAt !== null &&
    Number.isFinite(parsedStartsAt.getTime()) &&
    parsedStartsAt.getTime() > Date.now();
  const effectiveStatus: RaffleStatus = isFutureStart ? 'DRAFT' : input.status;
  const effectiveStartsAt = isFutureStart ? parsedStartsAt!.toISOString() : null;

  const newRaffle: RaffleRecord = {
    id: raffleId,
    slug: uniqueSlug,
    title: input.title.trim(),
    subtitle: input.subtitle.trim(),
    description: input.description.trim(),
    prizeImageUrl: mainImg,
    galleryImages: cleanGallery.length > 0 ? cleanGallery : [mainImg],
    ticketPrice: Number(input.ticketPrice),
    totalTickets: Number(input.totalTickets),
    numberPadding: padding,
    selectionMode: input.selectionMode,
    reservationMinutes: Math.max(5, Number(input.reservationMinutes || 30)),
    status: effectiveStatus,
    startsAt: effectiveStartsAt,
    drawDate: new Date(input.drawDate).toISOString(),
    bankAccountId: input.bankAccountId,
    drawMethod: input.drawMethod,
    commitHash,
    serverSeed,
    serverSeedRevealed: null,
    externalSeed: null,
    externalSource: null,
    rosterHash: null,
    winnerNumber: null,
    winnerUserId: null,
    drawnAt: null,
    isFeatured: input.isFeatured,
    createdAt: nowIso,
  };

  const newPacks: RafflePackRecord[] = input.packs.map((p) => ({
    id: crypto.randomUUID(),
    raffleId,
    label: p.label.trim(),
    quantity: Number(p.quantity),
    price: Number(p.price),
    isFeatured: Boolean(p.isFeatured),
  }));

  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      if (newRaffle.isFeatured) {
        for (const r of state.raffles) r.isFeatured = false;
      }
      state.raffles.unshift(newRaffle);
      state.packs.push(...newPacks);
      return buildPublicSummary(
        newRaffle,
        state.packs,
        state.bankAccounts,
        state.tickets,
        state.users
      );
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (newRaffle.isFeatured) {
      await conn.execute('UPDATE raffles SET is_featured = 0');
    }
    await conn.execute(
      `INSERT INTO raffles (id, slug, title, subtitle, description, prize_image_url, gallery_images, ticket_price, total_tickets, number_padding, selection_mode, reservation_minutes, status, starts_at, draw_date, bank_account_id, draw_method, commit_hash, server_seed, is_featured, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newRaffle.id,
        newRaffle.slug,
        newRaffle.title,
        newRaffle.subtitle,
        newRaffle.description,
        newRaffle.prizeImageUrl,
        JSON.stringify(newRaffle.galleryImages || []),
        newRaffle.ticketPrice,
        newRaffle.totalTickets,
        newRaffle.numberPadding,
        newRaffle.selectionMode,
        newRaffle.reservationMinutes,
        newRaffle.status,
        newRaffle.startsAt ? new Date(newRaffle.startsAt) : null,
        new Date(newRaffle.drawDate),
        newRaffle.bankAccountId,
        newRaffle.drawMethod,
        newRaffle.commitHash,
        newRaffle.serverSeed,
        newRaffle.isFeatured ? 1 : 0,
        new Date(newRaffle.createdAt),
      ]
    );
    for (const p of newPacks) {
      await conn.execute(
        `INSERT INTO raffle_packs (id, raffle_id, label, quantity, price, is_featured)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [p.id, p.raffleId, p.label, p.quantity, p.price, p.isFeatured ? 1 : 0]
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  const summary = await getRaffleBySlug(newRaffle.slug);
  if (!summary) throw new Error('Error al recuperar la rifa recién creada.');
  return summary;
}

export async function updateRaffle(
  raffleId: string,
  patch: Partial<{
    title: string;
    subtitle: string;
    description: string;
    prizeImageUrl: string | null;
    galleryImages: string[];
    ticketPrice: number;
    selectionMode: RaffleSelectionMode;
    reservationMinutes: number;
    status: RaffleStatus;
    startsAt: string | null;
    drawDate: string;
    bankAccountId: string | null;
    drawMethod: DrawMethod;
    isFeatured: boolean;
  }>
): Promise<RafflePublicSummary> {
  if (!isMysqlConfigured()) {
    const slug = await withLocalDbWrite((state) => {
      const raffle = state.raffles.find((r) => r.id === raffleId);
      if (!raffle) throw new Error('Rifa no encontrada.');
      if (raffle.status === 'DRAWN' && patch.status && patch.status !== 'DRAWN') {
        throw new Error('Una rifa ya sorteada no puede cambiar su estado.');
      }
      if (patch.isFeatured) {
        for (const r of state.raffles) r.isFeatured = false;
      }
      Object.assign(raffle, {
        ...(patch.title !== undefined ? { title: patch.title.trim() } : {}),
        ...(patch.subtitle !== undefined ? { subtitle: patch.subtitle.trim() } : {}),
        ...(patch.description !== undefined ? { description: patch.description.trim() } : {}),
        ...(patch.prizeImageUrl !== undefined ? { prizeImageUrl: patch.prizeImageUrl } : {}),
        ...(patch.galleryImages !== undefined ? { galleryImages: patch.galleryImages } : {}),
        ...(patch.ticketPrice !== undefined ? { ticketPrice: Number(patch.ticketPrice) } : {}),
        ...(patch.selectionMode !== undefined ? { selectionMode: patch.selectionMode } : {}),
        ...(patch.reservationMinutes !== undefined
          ? { reservationMinutes: Number(patch.reservationMinutes) }
          : {}),
        ...(patch.status !== undefined ? { status: patch.status } : {}),
        ...(patch.startsAt !== undefined
          ? {
              startsAt: patch.startsAt ? new Date(patch.startsAt).toISOString() : null,
            }
          : {}),
        ...(patch.drawDate !== undefined
          ? { drawDate: new Date(patch.drawDate).toISOString() }
          : {}),
        ...(patch.bankAccountId !== undefined ? { bankAccountId: patch.bankAccountId } : {}),
        ...(patch.drawMethod !== undefined ? { drawMethod: patch.drawMethod } : {}),
        ...(patch.isFeatured !== undefined ? { isFeatured: patch.isFeatured } : {}),
      });
      return raffle.slug;
    });
    const updated = await getRaffleBySlug(slug);
    if (!updated) throw new Error('Rifa no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const existing = await getRaffleById(raffleId);
  if (!existing) throw new Error('Rifa no encontrada.');
  if (existing.status === 'DRAWN' && patch.status && patch.status !== 'DRAWN') {
    throw new Error('Una rifa ya sorteada no puede cambiar su estado.');
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (patch.isFeatured) {
      await conn.execute('UPDATE raffles SET is_featured = 0');
    }
    const fields: string[] = [];
    const values: Array<string | number | Date | null> = [];
    if (patch.title !== undefined) {
      fields.push('title = ?');
      values.push(patch.title.trim());
    }
    if (patch.subtitle !== undefined) {
      fields.push('subtitle = ?');
      values.push(patch.subtitle.trim());
    }
    if (patch.description !== undefined) {
      fields.push('description = ?');
      values.push(patch.description.trim());
    }
    if (patch.prizeImageUrl !== undefined) {
      fields.push('prize_image_url = ?');
      values.push(patch.prizeImageUrl);
    }
    if (patch.galleryImages !== undefined) {
      fields.push('gallery_images = ?');
      values.push(JSON.stringify(patch.galleryImages));
    }
    if (patch.ticketPrice !== undefined) {
      fields.push('ticket_price = ?');
      values.push(Number(patch.ticketPrice));
    }
    if (patch.selectionMode !== undefined) {
      fields.push('selection_mode = ?');
      values.push(patch.selectionMode);
    }
    if (patch.reservationMinutes !== undefined) {
      fields.push('reservation_minutes = ?');
      values.push(Number(patch.reservationMinutes));
    }
    if (patch.status !== undefined) {
      fields.push('status = ?');
      values.push(patch.status);
    }
    if (patch.startsAt !== undefined) {
      fields.push('starts_at = ?');
      values.push(patch.startsAt ? new Date(patch.startsAt) : null);
    }
    if (patch.drawDate !== undefined) {
      fields.push('draw_date = ?');
      values.push(new Date(patch.drawDate));
    }
    if (patch.bankAccountId !== undefined) {
      fields.push('bank_account_id = ?');
      values.push(patch.bankAccountId);
    }
    if (patch.drawMethod !== undefined) {
      fields.push('draw_method = ?');
      values.push(patch.drawMethod);
    }
    if (patch.isFeatured !== undefined) {
      fields.push('is_featured = ?');
      values.push(patch.isFeatured ? 1 : 0);
    }
    if (fields.length > 0) {
      values.push(raffleId);
      await conn.execute(`UPDATE raffles SET ${fields.join(', ')} WHERE id = ?`, values);
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
  const updated = await getRaffleBySlug(existing.slug);
  if (!updated) throw new Error('Rifa no encontrada.');
  return updated;
}

export async function getOccupiedNumbersForRaffle(
  raffleId: string,
  includeOwnerDetails = false
): Promise<
  Array<{
    number: string;
    status: 'RESERVED' | 'CONFIRMED';
    orderCode?: string;
    orderStatus?: OrderStatus;
    userName?: string;
    userEmail?: string;
    userPhone?: string;
  }>
> {
  await releaseExpiredOrders();
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const list = state.tickets
        .filter((t) => t.raffleId === raffleId)
        .sort((a, b) => a.number.localeCompare(b.number));
      return list.map((t) => {
        if (!includeOwnerDetails) {
          return { number: t.number, status: t.status };
        }
        const order = state.orders.find((o) => o.id === t.orderId);
        const user = state.users.find((u) => u.id === t.userId);
        return {
          number: t.number,
          status: t.status,
          orderCode: order?.orderCode,
          orderStatus: order?.status,
          userName: user?.name,
          userEmail: user?.email,
          userPhone: user?.phone,
        };
      });
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  if (!includeOwnerDetails) {
    const [rows] = await pool.query<mysql.RowDataPacket[]>(
      'SELECT number, status FROM tickets WHERE raffle_id = ? ORDER BY number ASC',
      [raffleId]
    );
    return rows.map((r) => ({
      number: String(r.number),
      status: r.status === 'CONFIRMED' ? 'CONFIRMED' : 'RESERVED',
    }));
  }
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT t.number, t.status, o.order_code, o.status AS order_status, u.name AS user_name, u.email AS user_email, u.phone AS user_phone
     FROM tickets t
     JOIN orders o ON o.id = t.order_id
     JOIN users u ON u.id = t.user_id
     WHERE t.raffle_id = ?
     ORDER BY t.number ASC`,
    [raffleId]
  );
  return rows.map((r) => ({
    number: String(r.number),
    status: r.status === 'CONFIRMED' ? 'CONFIRMED' : 'RESERVED',
    orderCode: String(r.order_code),
    orderStatus: r.order_status as OrderStatus,
    userName: String(r.user_name),
    userEmail: String(r.user_email),
    userPhone: String(r.user_phone),
  }));
}

export async function createOrderAndReserveTickets(input: {
  raffleId: string;
  buyer: {
    existingUserId?: string | null;
    name: string;
    email: string;
    phone: string;
    rut?: string | null;
    password?: string;
  };
  packId?: string | null;
  randomQuantity?: number;
  selectedNumbers?: string[];
}): Promise<{ order: OrderWithDetails; assignedUser: SafeUser }> {
  await releaseExpiredOrders(true);
  const emailClean = input.buyer.email.trim().toLowerCase();
  const now = new Date();
  const nowIso = now.toISOString();

  if (!isMysqlConfigured()) {
    return withLocalDbWrite(async (state) => {
      const raffle = state.raffles.find((r) => r.id === input.raffleId);
      if (!raffle) throw new Error('La rifa seleccionada no existe.');
      if (raffle.status !== 'ACTIVE') {
        throw new Error('Esta rifa no está recibiendo compras en este momento.');
      }

      let user =
        (input.buyer.existingUserId
          ? state.users.find((u) => u.id === input.buyer.existingUserId)
          : undefined) || state.users.find((u) => u.email.toLowerCase() === emailClean);

      if (!user) {
        const pwHash = await hashPassword(
          input.buyer.password && input.buyer.password.length >= 6
            ? input.buyer.password
            : crypto.randomBytes(12).toString('hex')
        );
        user = {
          id: crypto.randomUUID(),
          name: input.buyer.name.trim(),
          email: emailClean,
          phone: input.buyer.phone.trim(),
          rut: input.buyer.rut?.trim() || null,
          passwordHash: pwHash,
          role: 'USER',
          createdAt: nowIso,
        };
        state.users.push(user);
      } else {
        const unpaidCount = state.orders.filter(
          (o) => o.userId === user!.id && o.status === 'AWAITING_PROOF'
        ).length;
        if (unpaidCount >= 3) {
          throw new Error(
            'Ya tienes 3 reservas pendientes sin comprobante. Sube tu comprobante en Mis Stickers o espera a que expiren antes de apartar más.'
          );
        }
      }

      const occupiedSet = new Set(
        state.tickets.filter((t) => t.raffleId === raffle.id).map((t) => t.number)
      );

      let numbersToAssign: string[] = [];
      let totalAmount = 0;

      if (input.selectedNumbers && input.selectedNumbers.length > 0) {
        if (raffle.selectionMode === 'RANDOM') {
          throw new Error('Esta rifa solo permite asignación automática por packs.');
        }
        const uniqueNums = Array.from(
          new Set(
            input.selectedNumbers.map((n) => {
              const parsed = parseInt(n, 10);
              if (Number.isNaN(parsed) || parsed < 0 || parsed >= raffle.totalTickets) {
                throw new Error(`El número ${n} está fuera del rango de esta rifa.`);
              }
              return formatTicketNumber(parsed, raffle.numberPadding);
            })
          )
        );
        for (const num of uniqueNums) {
          if (occupiedSet.has(num)) {
            throw new Error(`El número ${num} acaba de ser tomado por otro participante.`);
          }
        }
        numbersToAssign = uniqueNums.sort();
        const matchedPack = state.packs.find(
          (p) => p.raffleId === raffle.id && p.quantity === numbersToAssign.length
        );
        totalAmount = matchedPack ? matchedPack.price : numbersToAssign.length * raffle.ticketPrice;
      } else if (input.packId) {
        const pack = state.packs.find((p) => p.id === input.packId && p.raffleId === raffle.id);
        if (!pack) throw new Error('El pack seleccionado no existe para esta rifa.');
        numbersToAssign = pickRandomAvailableNumbers(
          raffle.totalTickets,
          raffle.numberPadding,
          occupiedSet,
          pack.quantity
        );
        totalAmount = pack.price;
      } else {
        const qty = Number(input.randomQuantity || 0);
        if (qty <= 0 || qty > 100) {
          throw new Error('Debes seleccionar entre 1 y 100 tickets.');
        }
        numbersToAssign = pickRandomAvailableNumbers(
          raffle.totalTickets,
          raffle.numberPadding,
          occupiedSet,
          qty
        );
        const matchedPack = state.packs.find(
          (p) => p.raffleId === raffle.id && p.quantity === qty
        );
        totalAmount = matchedPack ? matchedPack.price : qty * raffle.ticketPrice;
      }

      const orderId = crypto.randomUUID();
      const orderCode = generateOrderCode();
      const expiresAt = new Date(
        now.getTime() + raffle.reservationMinutes * 60 * 1000
      ).toISOString();

      const newOrder: OrderRecord = {
        id: orderId,
        orderCode,
        userId: user.id,
        raffleId: raffle.id,
        ticketCount: numbersToAssign.length,
        totalAmount,
        status: 'AWAITING_PROOF',
        receiptUrl: null,
        transferReference: null,
        adminNote: null,
        expiresAt,
        confirmedAt: null,
        confirmedById: null,
        createdAt: nowIso,
      };
      state.orders.unshift(newOrder);

      const createdTickets: TicketRecord[] = numbersToAssign.map((num) => ({
        id: crypto.randomUUID(),
        raffleId: raffle.id,
        orderId,
        userId: user.id,
        number: num,
        status: 'RESERVED',
        createdAt: nowIso,
      }));
      state.tickets.push(...createdTickets);

      const bankAccount =
        state.bankAccounts.find((b) => b.id === raffle.bankAccountId) ||
        state.bankAccounts.find((b) => b.isActive) ||
        null;

      return {
        assignedUser: sanitizeUser(user),
        order: {
          ...newOrder,
          user: sanitizeUser(user),
          raffle: {
            id: raffle.id,
            slug: raffle.slug,
            title: raffle.title,
            ticketPrice: raffle.ticketPrice,
            status: raffle.status,
          },
          bankAccount,
          tickets: createdTickets,
        },
      };
    });
  }

  // Modo MySQL con transaccion ACID + bloqueo FOR UPDATE
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [raffleRows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT * FROM raffles WHERE id = ? FOR UPDATE',
      [input.raffleId]
    );
    if (!raffleRows[0]) throw new Error('La rifa seleccionada no existe.');
    const raffle = mapRaffleRow(raffleRows[0]);
    if (raffle.status !== 'ACTIVE') {
      throw new Error('Esta rifa no está recibiendo compras en este momento.');
    }

    let user: UserRecord | null = null;
    if (input.buyer.existingUserId) {
      const [uRows] = await conn.query<mysql.RowDataPacket[]>(
        'SELECT * FROM users WHERE id = ? LIMIT 1',
        [input.buyer.existingUserId]
      );
      if (uRows[0]) user = mapUserRow(uRows[0]);
    }
    if (!user) {
      const [uRows] = await conn.query<mysql.RowDataPacket[]>(
        'SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1',
        [emailClean]
      );
      if (uRows[0]) user = mapUserRow(uRows[0]);
    }
    if (!user) {
      const pwHash = await hashPassword(
        input.buyer.password && input.buyer.password.length >= 6
          ? input.buyer.password
          : crypto.randomBytes(12).toString('hex')
      );
      user = {
        id: crypto.randomUUID(),
        name: input.buyer.name.trim(),
        email: emailClean,
        phone: input.buyer.phone.trim(),
        rut: input.buyer.rut?.trim() || null,
        passwordHash: pwHash,
        role: 'USER',
        createdAt: nowIso,
      };
      await conn.execute(
        `INSERT INTO users (id, name, email, phone, rut, password_hash, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'USER', ?)`,
        [user.id, user.name, user.email, user.phone, user.rut, user.passwordHash, now]
      );
    } else {
      const [pendingRows] = await conn.query<mysql.RowDataPacket[]>(
        `SELECT COUNT(*) AS cnt FROM orders WHERE user_id = ? AND status = 'AWAITING_PROOF'`,
        [user.id]
      );
      if (Number(pendingRows[0]?.cnt || 0) >= 3) {
        throw new Error(
          'Ya tienes 3 reservas pendientes sin comprobante. Sube tu comprobante en Mis Stickers o espera a que expiren antes de apartar más.'
        );
      }
    }

    const [tRows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT number FROM tickets WHERE raffle_id = ? FOR UPDATE',
      [raffle.id]
    );
    const occupiedSet = new Set(tRows.map((r) => String(r.number)));

    const [packRows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT * FROM raffle_packs WHERE raffle_id = ?',
      [raffle.id]
    );
    const packs = packRows.map(mapPackRow);

    let numbersToAssign: string[] = [];
    let totalAmount = 0;

    if (input.selectedNumbers && input.selectedNumbers.length > 0) {
      if (raffle.selectionMode === 'RANDOM') {
        throw new Error('Esta rifa solo permite asignación automática por packs.');
      }
      const uniqueNums = Array.from(
        new Set(
          input.selectedNumbers.map((n) => {
            const parsed = parseInt(n, 10);
            if (Number.isNaN(parsed) || parsed < 0 || parsed >= raffle.totalTickets) {
              throw new Error(`El número ${n} está fuera del rango de esta rifa.`);
            }
            return formatTicketNumber(parsed, raffle.numberPadding);
          })
        )
      );
      for (const num of uniqueNums) {
        if (occupiedSet.has(num)) {
          throw new Error(`El número ${num} acaba de ser tomado por otro participante.`);
        }
      }
      numbersToAssign = uniqueNums.sort();
      const matchedPack = packs.find((p) => p.quantity === numbersToAssign.length);
      totalAmount = matchedPack ? matchedPack.price : numbersToAssign.length * raffle.ticketPrice;
    } else if (input.packId) {
      const pack = packs.find((p) => p.id === input.packId);
      if (!pack) throw new Error('El pack seleccionado no existe.');
      numbersToAssign = pickRandomAvailableNumbers(
        raffle.totalTickets,
        raffle.numberPadding,
        occupiedSet,
        pack.quantity
      );
      totalAmount = pack.price;
    } else {
      const qty = Number(input.randomQuantity || 0);
      if (qty <= 0 || qty > 100) throw new Error('Debes seleccionar entre 1 y 100 tickets.');
      numbersToAssign = pickRandomAvailableNumbers(
        raffle.totalTickets,
        raffle.numberPadding,
        occupiedSet,
        qty
      );
      const matchedPack = packs.find((p) => p.quantity === qty);
      totalAmount = matchedPack ? matchedPack.price : qty * raffle.ticketPrice;
    }

    const orderId = crypto.randomUUID();
    const orderCode = generateOrderCode();
    const expiresAt = new Date(now.getTime() + raffle.reservationMinutes * 60 * 1000);

    await conn.execute(
      `INSERT INTO orders (id, order_code, user_id, raffle_id, ticket_count, total_amount, status, receipt_url, transfer_reference, admin_note, expires_at, confirmed_at, confirmed_by_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'AWAITING_PROOF', NULL, NULL, NULL, ?, NULL, NULL, ?)`,
      [orderId, orderCode, user.id, raffle.id, numbersToAssign.length, totalAmount, expiresAt, now]
    );

    for (const num of numbersToAssign) {
      await conn.execute(
        `INSERT INTO tickets (id, raffle_id, order_id, user_id, number, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'RESERVED', ?)`,
        [crypto.randomUUID(), raffle.id, orderId, user.id, num, now]
      );
    }

    await conn.commit();
    const order = await getOrderByCode(orderCode);
    if (!order) throw new Error('Error al recuperar la orden creada.');
    return { order, assignedUser: sanitizeUser(user) };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function getOrderByCode(orderCode: string): Promise<OrderWithDetails | null> {
  await releaseExpiredOrders();
  const cleanCode = orderCode.trim().toUpperCase();
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const order = state.orders.find((o) => o.orderCode.toUpperCase() === cleanCode);
      if (!order) return null;
      const user = state.users.find((u) => u.id === order.userId);
      const raffle = state.raffles.find((r) => r.id === order.raffleId);
      if (!user || !raffle) return null;
      const bankAccount =
        state.bankAccounts.find((b) => b.id === raffle.bankAccountId) ||
        state.bankAccounts.find((b) => b.isActive) ||
        null;
      const tickets = state.tickets
        .filter((t) => t.orderId === order.id)
        .sort((a, b) => a.number.localeCompare(b.number));

      return {
        ...order,
        user: sanitizeUser(user),
        raffle: {
          id: raffle.id,
          slug: raffle.slug,
          title: raffle.title,
          ticketPrice: raffle.ticketPrice,
          status: raffle.status,
        },
        bankAccount,
        tickets,
      };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [oRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM orders WHERE UPPER(order_code) = ? LIMIT 1',
    [cleanCode]
  );
  if (!oRows[0]) return null;
  const order = mapOrderRow(oRows[0]);
  const [uRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM users WHERE id = ? LIMIT 1',
    [order.userId]
  );
  const [rRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffles WHERE id = ? LIMIT 1',
    [order.raffleId]
  );
  if (!uRows[0] || !rRows[0]) return null;
  const user = mapUserRow(uRows[0]);
  const raffle = mapRaffleRow(rRows[0]);
  const [bRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM bank_accounts');
  const banks = bRows.map(mapBankRow);
  const bankAccount =
    banks.find((b) => b.id === raffle.bankAccountId) || banks.find((b) => b.isActive) || null;
  const [tRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM tickets WHERE order_id = ? ORDER BY number ASC',
    [order.id]
  );
  return {
    ...order,
    user: sanitizeUser(user),
    raffle: {
      id: raffle.id,
      slug: raffle.slug,
      title: raffle.title,
      ticketPrice: raffle.ticketPrice,
      status: raffle.status,
    },
    bankAccount,
    tickets: tRows.map(mapTicketRow),
  };
}

export async function submitTransferProof(input: {
  orderCode: string;
  receiptUrl: string | null;
  transferReference: string;
}): Promise<OrderWithDetails> {
  await releaseExpiredOrders();
  const cleanCode = input.orderCode.trim().toUpperCase();

  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      const order = state.orders.find((o) => o.orderCode.toUpperCase() === cleanCode);
      if (!order) throw new Error('Orden no encontrada.');
      if (order.status === 'EXPIRED') {
        throw new Error('El tiempo de reserva expiró. Crea una nueva reserva.');
      }
      if (order.status === 'CONFIRMED') {
        throw new Error('Este pedido ya fue confirmado.');
      }
      order.status = 'PENDING_REVIEW';
      if (input.receiptUrl) order.receiptUrl = input.receiptUrl;
      order.transferReference = input.transferReference.trim() || order.transferReference;
      order.expiresAt = null;
    });
    const updated = await getOrderByCode(cleanCode);
    if (!updated) throw new Error('Orden no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const existing = await getOrderByCode(cleanCode);
  if (!existing) throw new Error('Orden no encontrada.');
  if (existing.status === 'EXPIRED') {
    throw new Error('El tiempo de reserva expiró. Crea una nueva reserva.');
  }
  if (existing.status === 'CONFIRMED') {
    throw new Error('Este pedido ya fue confirmado.');
  }
  await pool.execute(
    `UPDATE orders
     SET status = 'PENDING_REVIEW',
         receipt_url = COALESCE(?, receipt_url),
         transfer_reference = ?,
         expires_at = NULL
     WHERE id = ?`,
    [input.receiptUrl, input.transferReference.trim(), existing.id]
  );
  const updated = await getOrderByCode(cleanCode);
  if (!updated) throw new Error('Orden no encontrada.');
  return updated;
}

export async function listOrders(filters?: {
  status?: OrderStatus | 'ALL';
  raffleId?: string;
  query?: string;
}): Promise<OrderWithDetails[]> {
  await releaseExpiredOrders();
  const q = filters?.query?.trim().toLowerCase() || '';

  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const result: OrderWithDetails[] = [];
      for (const order of state.orders) {
        if (filters?.status && filters.status !== 'ALL' && order.status !== filters.status) {
          continue;
        }
        if (filters?.raffleId && filters.raffleId !== 'ALL' && order.raffleId !== filters.raffleId) {
          continue;
        }
        const user = state.users.find((u) => u.id === order.userId);
        const raffle = state.raffles.find((r) => r.id === order.raffleId);
        if (!user || !raffle) continue;
        const tickets = state.tickets
          .filter((t) => t.orderId === order.id)
          .sort((a, b) => a.number.localeCompare(b.number));

        if (q) {
          const matchesOrder =
            order.orderCode.toLowerCase().includes(q) ||
            (order.transferReference || '').toLowerCase().includes(q) ||
            user.name.toLowerCase().includes(q) ||
            user.email.toLowerCase().includes(q) ||
            user.phone.toLowerCase().includes(q) ||
            (user.rut || '').toLowerCase().includes(q) ||
            tickets.some((t) => t.number.toLowerCase().includes(q));
          if (!matchesOrder) continue;
        }

        const bankAccount =
          state.bankAccounts.find((b) => b.id === raffle.bankAccountId) ||
          state.bankAccounts.find((b) => b.isActive) ||
          null;
        result.push({
          ...order,
          user: sanitizeUser(user),
          raffle: {
            id: raffle.id,
            slug: raffle.slug,
            title: raffle.title,
            ticketPrice: raffle.ticketPrice,
            status: raffle.status,
          },
          bankAccount,
          tickets,
        });
      }
      return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [oRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM orders ORDER BY created_at DESC'
  );
  const [uRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM users');
  const [rRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM raffles');
  const [bRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM bank_accounts');
  const [tRows] = await pool.query<mysql.RowDataPacket[]>('SELECT * FROM tickets');

  const users = uRows.map(mapUserRow);
  const raffles = rRows.map(mapRaffleRow);
  const banks = bRows.map(mapBankRow);
  const ticketsAll = tRows.map(mapTicketRow);

  const result: OrderWithDetails[] = [];
  for (const orRow of oRows) {
    const order = mapOrderRow(orRow);
    if (filters?.status && filters.status !== 'ALL' && order.status !== filters.status) continue;
    if (filters?.raffleId && filters.raffleId !== 'ALL' && order.raffleId !== filters.raffleId) {
      continue;
    }
    const user = users.find((u) => u.id === order.userId);
    const raffle = raffles.find((r) => r.id === order.raffleId);
    if (!user || !raffle) continue;
    const tickets = ticketsAll
      .filter((t) => t.orderId === order.id)
      .sort((a, b) => a.number.localeCompare(b.number));
    if (q) {
      const matches =
        order.orderCode.toLowerCase().includes(q) ||
        (order.transferReference || '').toLowerCase().includes(q) ||
        user.name.toLowerCase().includes(q) ||
        user.email.toLowerCase().includes(q) ||
        user.phone.toLowerCase().includes(q) ||
        (user.rut || '').toLowerCase().includes(q) ||
        tickets.some((t) => t.number.toLowerCase().includes(q));
      if (!matches) continue;
    }
    const bankAccount =
      banks.find((b) => b.id === raffle.bankAccountId) || banks.find((b) => b.isActive) || null;
    result.push({
      ...order,
      user: sanitizeUser(user),
      raffle: {
        id: raffle.id,
        slug: raffle.slug,
        title: raffle.title,
        ticketPrice: raffle.ticketPrice,
        status: raffle.status,
      },
      bankAccount,
      tickets,
    });
  }
  return result;
}

export async function confirmOrderByAdmin(
  orderId: string,
  adminId: string,
  adminNote?: string
): Promise<OrderWithDetails> {
  const now = new Date();
  const nowIso = now.toISOString();

  if (!isMysqlConfigured()) {
    const orderCode = await withLocalDbWrite((state) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Orden no encontrada.');
      if (order.status !== 'PENDING_REVIEW') {
        throw new Error(
          'Solo se pueden confirmar pedidos que ya enviaron comprobante (Por Confirmar).'
        );
      }
      order.status = 'CONFIRMED';
      order.confirmedAt = nowIso;
      order.confirmedById = adminId;
      order.expiresAt = null;
      if (adminNote?.trim()) order.adminNote = adminNote.trim();
      for (const t of state.tickets) {
        if (t.orderId === order.id) t.status = 'CONFIRMED';
      }
      return order.orderCode;
    });
    const updated = await getOrderByCode(orderCode);
    if (!updated) throw new Error('Orden no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT * FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );
    if (!rows[0]) throw new Error('Orden no encontrada.');
    const order = mapOrderRow(rows[0]);
    if (order.status !== 'PENDING_REVIEW') {
      throw new Error(
        'Solo se pueden confirmar pedidos que ya enviaron comprobante (Por Confirmar).'
      );
    }
    await conn.execute(
      `UPDATE orders SET status = 'CONFIRMED', confirmed_at = ?, confirmed_by_id = ?, expires_at = NULL, admin_note = COALESCE(?, admin_note) WHERE id = ?`,
      [now, adminId, adminNote?.trim() || null, orderId]
    );
    await conn.execute(`UPDATE tickets SET status = 'CONFIRMED' WHERE order_id = ?`, [orderId]);
    await conn.commit();
    const updated = await getOrderByCode(order.orderCode);
    if (!updated) throw new Error('Orden no encontrada.');
    return updated;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}


export async function rejectOrderByAdmin(
  orderId: string,
  adminId: string,
  adminNote?: string
): Promise<OrderWithDetails> {
  if (!isMysqlConfigured()) {
    const orderCode = await withLocalDbWrite((state) => {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) throw new Error('Orden no encontrada.');
      if (order.status === 'CONFIRMED') {
        throw new Error('No se puede rechazar un pedido ya confirmado.');
      }
      order.status = 'REJECTED';
      order.confirmedById = adminId;
      order.expiresAt = null;
      order.adminNote = adminNote?.trim() || 'Transferencia no validada / rechazada por admin.';
      state.tickets = state.tickets.filter((t) => t.orderId !== order.id);
      return order.orderCode;
    });
    const updated = await getOrderByCode(orderCode);
    if (!updated) throw new Error('Orden no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT * FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );
    if (!rows[0]) throw new Error('Orden no encontrada.');
    const order = mapOrderRow(rows[0]);
    if (order.status === 'CONFIRMED') {
      throw new Error('No se puede rechazar un pedido ya confirmado.');
    }
    await conn.execute('DELETE FROM tickets WHERE order_id = ?', [orderId]);
    await conn.execute(
      `UPDATE orders SET status = 'REJECTED', confirmed_by_id = ?, expires_at = NULL, admin_note = ? WHERE id = ?`,
      [
        adminId,
        adminNote?.trim() || 'Transferencia no validada / rechazada por admin.',
        orderId,
      ]
    );
    await conn.commit();
    const updated = await getOrderByCode(order.orderCode);
    if (!updated) throw new Error('Orden no encontrada.');
    return updated;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}


export async function getUserOrdersAndTickets(userId: string): Promise<OrderWithDetails[]> {
  await releaseExpiredOrders();
  const all = await listOrders({ status: 'ALL' });
  return all.filter((o) => o.userId === userId);
}

export async function verifyPublicByQuery(
  query: string,
  raffleId?: string
): Promise<{
  orders: OrderWithDetails[];
}> {
  await releaseExpiredOrders();
  const q = query.trim().toLowerCase();
  if (!q) return { orders: [] };
  const isNumericQuery = /^\d+$/.test(q);
  const numericVal = isNumericQuery ? Number(q) : null;
  const cleanRaffleId = raffleId?.trim() || undefined;

  let matched: OrderWithDetails[];
  if (!isMysqlConfigured()) {
    const all = await listOrders({ status: 'ALL', raffleId: cleanRaffleId });
    matched = all.filter(
      (o) =>
        o.orderCode.toLowerCase() === q ||
        o.user.email.toLowerCase() === q ||
        (o.user.rut && o.user.rut.toLowerCase() === q) ||
        o.tickets.some(
          (t) =>
            t.number.toLowerCase() === q ||
            (numericVal !== null && /^\d+$/.test(t.number) && Number(t.number) === numericVal)
        )
    );
  } else {
    await ensureMysqlSeeded();
    const pool = getMysqlPool();
    const raffleClause = cleanRaffleId ? 'o.raffle_id = ? AND ' : '';
    const ticketMatchSql =
      numericVal !== null
        ? `(LOWER(t.number) = ? OR (t.number REGEXP '^[0-9]+$' AND CAST(t.number AS UNSIGNED) = ?))`
        : `LOWER(t.number) = ?`;
    const params: Array<string | number> = [];
    if (cleanRaffleId) params.push(cleanRaffleId);
    params.push(q, q, q, q);
    if (numericVal !== null) params.push(numericVal);

    const [oRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT DISTINCT o.*
       FROM orders o
       JOIN users u ON u.id = o.user_id
       WHERE ${raffleClause}(
          LOWER(o.order_code) = ?
          OR LOWER(u.email) = ?
          OR LOWER(COALESCE(u.rut, '')) = ?
          OR EXISTS (
            SELECT 1 FROM tickets t WHERE t.order_id = o.id AND ${ticketMatchSql}
          )
       )
       ORDER BY o.created_at DESC
       LIMIT 25`,
      params
    );
    if (oRows.length === 0) return { orders: [] };
    const orderIds = oRows.map((r) => String(r.id));
    const userIds = Array.from(new Set(oRows.map((r) => String(r.user_id))));
    const raffleIds = Array.from(new Set(oRows.map((r) => String(r.raffle_id))));

    const oPlace = orderIds.map(() => '?').join(',');
    const uPlace = userIds.map(() => '?').join(',');
    const rPlace = raffleIds.map(() => '?').join(',');

    const [uRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT * FROM users WHERE id IN (${uPlace})`,
      userIds
    );
    const [rRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT * FROM raffles WHERE id IN (${rPlace})`,
      raffleIds
    );
    const [tRows] = await pool.query<mysql.RowDataPacket[]>(
      `SELECT * FROM tickets WHERE order_id IN (${oPlace}) ORDER BY number ASC`,
      orderIds
    );

    const users = uRows.map(mapUserRow);
    const raffles = rRows.map(mapRaffleRow);
    const tickets = tRows.map(mapTicketRow);

    matched = oRows
      .map((orRow): OrderWithDetails | null => {
        const order = mapOrderRow(orRow);
        const user = users.find((u) => u.id === order.userId);
        const raffle = raffles.find((r) => r.id === order.raffleId);
        if (!user || !raffle) return null;
        return {
          ...order,
          user: sanitizeUser(user),
          raffle: {
            id: raffle.id,
            slug: raffle.slug,
            title: raffle.title,
            ticketPrice: raffle.ticketPrice,
            status: raffle.status,
          },
          bankAccount: null,
          tickets: tickets.filter((t) => t.orderId === order.id),
        };
      })
      .filter((o): o is OrderWithDetails => o !== null);
  }

  // Sanitizar datos sensibles de contacto en consulta publica
  const sanitized = matched.map((o) => ({
    ...o,
    receiptUrl: null,
    user: {
      ...o.user,
      name: maskParticipantName(o.user.name),
      email: '***',
      phone: maskPhoneOrRut(o.user.phone, o.user.rut),
      rut: null,
    },
  }));
  return { orders: sanitized };
}

export async function listUsersWithStats(): Promise<
  Array<SafeUser & { totalOrders: number; confirmedTickets: number; totalSpent: number }>
> {
  await releaseExpiredOrders();
  const orders = await listOrders({ status: 'ALL' });
  const usersList = !isMysqlConfigured()
    ? await withLocalDbRead((s) => s.users.map(sanitizeUser))
    : await (async () => {
        await ensureMysqlSeeded();
        const pool = getMysqlPool();
        const [rows] = await pool.query<mysql.RowDataPacket[]>(
          'SELECT * FROM users ORDER BY created_at DESC'
        );
        return rows.map((r) => sanitizeUser(mapUserRow(r)));
      })();

  return usersList.map((u) => {
    const userOrders = orders.filter((o) => o.userId === u.id);
    const confirmed = userOrders.filter((o) => o.status === 'CONFIRMED');
    return {
      ...u,
      totalOrders: userOrders.length,
      confirmedTickets: confirmed.reduce((acc, o) => acc + o.ticketCount, 0),
      totalSpent: confirmed.reduce((acc, o) => acc + o.totalAmount, 0),
    };
  });
}

export async function getPublicRosterForRaffle(raffleId: string): Promise<{
  roster: PublicRosterEntry[];
  rosterHash: string;
}> {
  await releaseExpiredOrders();
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const confirmed = state.tickets
        .filter((t) => t.raffleId === raffleId && t.status === 'CONFIRMED')
        .sort((a, b) => a.number.localeCompare(b.number));
      const roster: PublicRosterEntry[] = confirmed.map((t) => {
        const u = state.users.find((user) => user.id === t.userId);
        return {
          number: t.number,
          maskedName: maskParticipantName(u?.name || 'Participante'),
          maskedContact: maskPhoneOrRut(u?.phone || '', u?.rut),
          status: t.status,
        };
      });
      const rosterHash = sha256Hex(
        JSON.stringify(roster.map((r) => `${r.number}:${r.maskedName}:${r.maskedContact}`))
      );
      return { roster, rosterHash };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT t.number, t.status, u.name, u.phone, u.rut
     FROM tickets t
     JOIN users u ON u.id = t.user_id
     WHERE t.raffle_id = ? AND t.status = 'CONFIRMED'
     ORDER BY t.number ASC`,
    [raffleId]
  );
  const roster: PublicRosterEntry[] = rows.map((r) => ({
    number: String(r.number),
    maskedName: maskParticipantName(String(r.name)),
    maskedContact: maskPhoneOrRut(String(r.phone), r.rut ? String(r.rut) : null),
    status: 'CONFIRMED',
  }));
  const rosterHash = sha256Hex(
    JSON.stringify(roster.map((r) => `${r.number}:${r.maskedName}:${r.maskedContact}`))
  );
  return { roster, rosterHash };
}

export async function executeRaffleDraw(input: {
  raffleId: string;
  externalSeed: string;
  externalSource: string;
}): Promise<RafflePublicSummary> {
  await releaseExpiredOrders();
  const now = new Date();
  const nowIso = now.toISOString();

  if (!isMysqlConfigured()) {
    const slug = await withLocalDbWrite((state) => {
      const raffle = state.raffles.find((r) => r.id === input.raffleId);
      if (!raffle) throw new Error('Rifa no encontrada.');
      if (raffle.status === 'DRAWN') {
        throw new Error('Esta rifa ya fue sorteada. La ejecución es única e irreversible.');
      }
      const confirmed = state.tickets
        .filter((t) => t.raffleId === raffle.id && t.status === 'CONFIRMED')
        .sort((a, b) => a.number.localeCompare(b.number));
      if (confirmed.length === 0) {
        throw new Error('Debe haber al menos 1 ticket confirmado para realizar el sorteo.');
      }

      const rosterForHash = confirmed.map((t) => {
        const u = state.users.find((user) => user.id === t.userId);
        return `${t.number}:${maskParticipantName(u?.name || 'Participante')}:${maskPhoneOrRut(u?.phone || '', u?.rut)}`;
      });
      const rosterHash = sha256Hex(JSON.stringify(rosterForHash));

      const result = computeWinnerFromConfirmed(
        raffle,
        confirmed,
        input.externalSeed,
        input.externalSource
      );

      raffle.status = 'DRAWN';
      raffle.rosterHash = rosterHash;
      raffle.winnerNumber = result.winnerTicket.number;
      raffle.winnerUserId = result.winnerTicket.userId;
      raffle.externalSeed = result.externalSeed;
      raffle.externalSource = result.externalSource;
      raffle.serverSeedRevealed = result.serverSeedRevealed;
      raffle.drawnAt = nowIso;

      return raffle.slug;
    });
    const updated = await getRaffleBySlug(slug);
    if (!updated) throw new Error('Rifa no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rRows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT * FROM raffles WHERE id = ? FOR UPDATE',
      [input.raffleId]
    );
    if (!rRows[0]) throw new Error('Rifa no encontrada.');
    const raffle = mapRaffleRow(rRows[0]);
    if (raffle.status === 'DRAWN') {
      throw new Error('Esta rifa ya fue sorteada. La ejecución es única e irreversible.');
    }
    const [tRows] = await conn.query<mysql.RowDataPacket[]>(
      `SELECT t.*, u.name AS u_name, u.phone AS u_phone, u.rut AS u_rut
       FROM tickets t
       JOIN users u ON u.id = t.user_id
       WHERE t.raffle_id = ? AND t.status = 'CONFIRMED'
       ORDER BY t.number ASC FOR UPDATE`,
      [raffle.id]
    );
    if (tRows.length === 0) {
      throw new Error('Debe haber al menos 1 ticket confirmado para realizar el sorteo.');
    }
    const confirmed = tRows.map(mapTicketRow);
    const rosterForHash = tRows.map(
      (r) =>
        `${String(r.number)}:${maskParticipantName(String(r.u_name))}:${maskPhoneOrRut(String(r.u_phone), r.u_rut ? String(r.u_rut) : null)}`
    );
    const rosterHash = sha256Hex(JSON.stringify(rosterForHash));
    const result = computeWinnerFromConfirmed(
      raffle,
      confirmed,
      input.externalSeed,
      input.externalSource
    );

    await conn.execute(
      `UPDATE raffles
       SET status = 'DRAWN',
           roster_hash = ?,
           winner_number = ?,
           winner_user_id = ?,
           external_seed = ?,
           external_source = ?,
           server_seed_revealed = ?,
           drawn_at = ?
       WHERE id = ?`,
      [
        rosterHash,
        result.winnerTicket.number,
        result.winnerTicket.userId,
        result.externalSeed,
        result.externalSource,
        result.serverSeedRevealed,
        now,
        raffle.id,
      ]
    );
    await conn.commit();
    const updated = await getRaffleBySlug(raffle.slug);
    if (!updated) throw new Error('Rifa no encontrada.');
    return updated;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function addRaffleReminder(input: {
  raffleId: string;
  email: string;
  name?: string | null;
}): Promise<{ reminder: RaffleReminderRecord; alreadySubscribed: boolean }> {
  const cleanEmail = input.email.trim().toLowerCase();
  const cleanName = input.name?.trim() || null;
  const now = new Date().toISOString();

  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      if (!state.reminders) state.reminders = [];
      const existing = state.reminders.find(
        (r) => r.raffleId === input.raffleId && r.email === cleanEmail
      );
      if (existing) {
        if (cleanName && !existing.name) existing.name = cleanName;
        return { reminder: existing, alreadySubscribed: true };
      }
      const created: RaffleReminderRecord = {
        id: crypto.randomUUID(),
        raffleId: input.raffleId,
        email: cleanEmail,
        name: cleanName,
        notifiedAt: null,
        createdAt: now,
      };
      state.reminders.push(created);
      return { reminder: created, alreadySubscribed: false };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [existingRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffle_reminders WHERE raffle_id = ? AND email = ? LIMIT 1',
    [input.raffleId, cleanEmail]
  );
  if (existingRows[0]) {
    const r = existingRows[0];
    return {
      alreadySubscribed: true,
      reminder: {
        id: String(r.id),
        raffleId: String(r.raffle_id),
        email: String(r.email),
        name: r.name ? String(r.name) : null,
        notifiedAt: toIsoOrNull(r.notified_at),
        createdAt: toIso(r.created_at),
      },
    };
  }

  const id = crypto.randomUUID();
  await pool.execute(
    'INSERT INTO raffle_reminders (id, raffle_id, email, name, created_at) VALUES (?, ?, ?, ?, ?)',
    [id, input.raffleId, cleanEmail, cleanName, now]
  );
  return {
    alreadySubscribed: false,
    reminder: {
      id,
      raffleId: input.raffleId,
      email: cleanEmail,
      name: cleanName,
      notifiedAt: null,
      createdAt: now,
    },
  };
}

export async function listPendingRaffleReminders(
  raffleId: string
): Promise<RaffleReminderRecord[]> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) =>
      (state.reminders || []).filter((r) => r.raffleId === raffleId && !r.notifiedAt)
    );
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffle_reminders WHERE raffle_id = ? AND notified_at IS NULL ORDER BY created_at ASC',
    [raffleId]
  );
  return rows.map((r) => ({
    id: String(r.id),
    raffleId: String(r.raffle_id),
    email: String(r.email),
    name: r.name ? String(r.name) : null,
    notifiedAt: toIsoOrNull(r.notified_at),
    createdAt: toIso(r.created_at),
  }));
}

export async function getReminderCountsByRaffle(): Promise<Record<string, number>> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => {
      const counts: Record<string, number> = {};
      for (const r of state.reminders || []) {
        if (!r.notifiedAt) {
          counts[r.raffleId] = (counts[r.raffleId] || 0) + 1;
        }
      }
      return counts;
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT raffle_id, COUNT(*) AS cnt FROM raffle_reminders WHERE notified_at IS NULL GROUP BY raffle_id'
  );
  const counts: Record<string, number> = {};
  for (const row of rows) {
    counts[String(row.raffle_id)] = Number(row.cnt);
  }
  return counts;
}

export async function markRaffleRemindersNotified(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const now = new Date().toISOString();
  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      const set = new Set(ids);
      for (const r of state.reminders || []) {
        if (set.has(r.id)) r.notifiedAt = now;
      }
    });
    return;
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const placeholders = ids.map(() => '?').join(',');
  await pool.execute(
    `UPDATE raffle_reminders SET notified_at = ? WHERE id IN (${placeholders})`,
    [new Date(), ...ids]
  );
}

export async function listPendingStartingReminders(
  raffleId: string
): Promise<RaffleReminderRecord[]> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) =>
      (state.reminders || []).filter(
        (r) => r.raffleId === raffleId && !r.startingNotifiedAt && !r.notifiedAt
      )
    );
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM raffle_reminders WHERE raffle_id = ? AND starting_notified_at IS NULL AND notified_at IS NULL ORDER BY created_at ASC',
    [raffleId]
  );
  return rows.map((r) => ({
    id: String(r.id),
    raffleId: String(r.raffle_id),
    email: String(r.email),
    name: r.name ? String(r.name) : null,
    startingNotifiedAt: toIsoOrNull(r.starting_notified_at),
    notifiedAt: toIsoOrNull(r.notified_at),
    createdAt: toIso(r.created_at),
  }));
}

export async function markRaffleRemindersStartingNotified(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const now = new Date();
  const nowIso = now.toISOString();
  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      const set = new Set(ids);
      for (const r of state.reminders || []) {
        if (set.has(r.id)) r.startingNotifiedAt = nowIso;
      }
    });
    return;
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const placeholders = ids.map(() => '?').join(',');
  await pool.execute(
    `UPDATE raffle_reminders SET starting_notified_at = ? WHERE id IN (${placeholders})`,
    [now, ...ids]
  );
}

// --- Suscriptores globales para avisos de nuevas rifas ---

export async function addNewsletterSubscriber(input: {
  email: string;
  name?: string | null;
}): Promise<{ subscriber: NewsletterSubscriberRecord; alreadySubscribed: boolean }> {
  const email = input.email.trim().toLowerCase();
  const name = input.name?.trim().slice(0, 120) || null;
  const now = new Date();
  const nowIso = now.toISOString();

  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      if (!state.newsletter) state.newsletter = [];
      const existing = state.newsletter.find((s) => s.email === email);
      if (existing) {
        if (existing.isActive) {
          return { subscriber: existing, alreadySubscribed: true };
        }
        existing.isActive = true;
        if (name) existing.name = name;
        return { subscriber: existing, alreadySubscribed: false };
      }
      const created: NewsletterSubscriberRecord = {
        id: crypto.randomUUID(),
        email,
        name,
        isActive: true,
        unsubscribeToken: crypto.randomBytes(24).toString('hex'),
        createdAt: nowIso,
      };
      state.newsletter.push(created);
      return { subscriber: created, alreadySubscribed: false };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [existingRows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM newsletter_subscribers WHERE email = ? LIMIT 1',
    [email]
  );
  if (existingRows[0]) {
    const row = existingRows[0];
    const wasActive = Number(row.is_active) === 1;
    if (!wasActive) {
      await pool.execute(
        'UPDATE newsletter_subscribers SET is_active = 1, name = COALESCE(?, name) WHERE id = ?',
        [name, String(row.id)]
      );
    }
    return {
      alreadySubscribed: wasActive,
      subscriber: {
        id: String(row.id),
        email: String(row.email),
        name: name || (row.name ? String(row.name) : null),
        isActive: true,
        unsubscribeToken: String(row.unsubscribe_token),
        createdAt: toIso(row.created_at),
      },
    };
  }

  const created: NewsletterSubscriberRecord = {
    id: crypto.randomUUID(),
    email,
    name,
    isActive: true,
    unsubscribeToken: crypto.randomBytes(24).toString('hex'),
    createdAt: nowIso,
  };
  await pool.execute(
    `INSERT INTO newsletter_subscribers (id, email, name, is_active, unsubscribe_token, created_at)
     VALUES (?, ?, ?, 1, ?, ?)`,
    [created.id, created.email, created.name, created.unsubscribeToken, now]
  );
  return { subscriber: created, alreadySubscribed: false };
}

export async function unsubscribeNewsletterByToken(token: string): Promise<boolean> {
  const clean = token.trim();
  if (!clean) return false;
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      const sub = (state.newsletter || []).find((s) => s.unsubscribeToken === clean);
      if (!sub) return false;
      sub.isActive = false;
      return true;
    });
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [res] = await pool.execute<mysql.ResultSetHeader>(
    'UPDATE newsletter_subscribers SET is_active = 0 WHERE unsubscribe_token = ?',
    [clean]
  );
  return res.affectedRows > 0;
}

export async function listActiveNewsletterSubscribers(): Promise<NewsletterSubscriberRecord[]> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => (state.newsletter || []).filter((s) => s.isActive));
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM newsletter_subscribers WHERE is_active = 1 ORDER BY created_at ASC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    name: r.name ? String(r.name) : null,
    isActive: Number(r.is_active) === 1,
    unsubscribeToken: String(r.unsubscribe_token),
    createdAt: toIso(r.created_at),
  }));
}

export async function getNewsletterSubscriberCount(): Promise<number> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) => (state.newsletter || []).filter((s) => s.isActive).length);
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT COUNT(*) AS cnt FROM newsletter_subscribers WHERE is_active = 1'
  );
  return Number(rows[0]?.cnt || 0);
}

export async function listAllNewsletterSubscribers(): Promise<NewsletterSubscriberRecord[]> {
  if (!isMysqlConfigured()) {
    return withLocalDbRead((state) =>
      [...(state.newsletter || [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    );
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT * FROM newsletter_subscribers ORDER BY created_at DESC'
  );
  return rows.map((r) => ({
    id: String(r.id),
    email: String(r.email),
    name: r.name ? String(r.name) : null,
    isActive: Number(r.is_active) === 1,
    unsubscribeToken: String(r.unsubscribe_token),
    createdAt: toIso(r.created_at),
  }));
}

export async function setNewsletterSubscriberActive(
  id: string,
  isActive: boolean
): Promise<void> {
  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      const sub = (state.newsletter || []).find((s) => s.id === id);
      if (!sub) throw new Error('Suscriptor no encontrado.');
      sub.isActive = isActive;
    });
    return;
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [res] = await pool.execute<mysql.ResultSetHeader>(
    'UPDATE newsletter_subscribers SET is_active = ? WHERE id = ?',
    [isActive ? 1 : 0, id]
  );
  if (res.affectedRows === 0) throw new Error('Suscriptor no encontrado.');
}

export async function deleteNewsletterSubscriberById(id: string): Promise<void> {
  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      if (!state.newsletter) return;
      const idx = state.newsletter.findIndex((s) => s.id === id);
      if (idx === -1) throw new Error('Suscriptor no encontrado.');
      state.newsletter.splice(idx, 1);
    });
    return;
  }
  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [res] = await pool.execute<mysql.ResultSetHeader>(
    'DELETE FROM newsletter_subscribers WHERE id = ?',
    [id]
  );
  if (res.affectedRows === 0) throw new Error('Suscriptor no encontrado.');
}

// --- Gestión de usuarios y roles (exclusivo SUPERADMIN) ---

export async function createManagedUser(input: {
  name: string;
  email: string;
  phone: string;
  rut?: string | null;
  password: string;
  role: UserRole;
}): Promise<SafeUser> {
  const email = input.email.trim().toLowerCase();
  const safeRole: UserRole = input.role === 'ADMIN' ? 'ADMIN' : 'USER';
  const passwordHash = await hashPassword(input.password);
  const nowIso = new Date().toISOString();
  const newUser: UserRecord = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    phone: input.phone.trim(),
    rut: input.rut?.trim() || null,
    passwordHash,
    role: safeRole,
    emailVerifiedAt: nowIso,
    createdAt: nowIso,
  };

  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        throw new Error('Ya existe una cuenta registrada con ese correo.');
      }
      state.users.push(newUser);
      return sanitizeUser(newUser);
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const existing = await getUserByEmail(email);
  if (existing) {
    throw new Error('Ya existe una cuenta registrada con ese correo.');
  }
  await pool.execute(
    `INSERT INTO users (id, name, email, phone, rut, password_hash, role, email_verified_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newUser.id,
      newUser.name,
      newUser.email,
      newUser.phone,
      newUser.rut,
      newUser.passwordHash,
      newUser.role,
      new Date(nowIso),
      new Date(newUser.createdAt),
    ]
  );
  return sanitizeUser(newUser);
}

export async function updateUserRole(userId: string, nextRole: 'USER' | 'ADMIN'): Promise<SafeUser> {
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) throw new Error('Usuario no encontrado.');
      if (target.role === 'SUPERADMIN') {
        throw new Error('No se puede cambiar el rol de un SUPERADMIN.');
      }
      target.role = nextRole;
      return sanitizeUser(target);
    });
  }

  await ensureMysqlSeeded();
  const target = await getUserById(userId);
  if (!target) throw new Error('Usuario no encontrado.');
  if (target.role === 'SUPERADMIN') {
    throw new Error('No se puede cambiar el rol de un SUPERADMIN.');
  }
  const pool = getMysqlPool();
  await pool.execute('UPDATE users SET role = ? WHERE id = ?', [nextRole, userId]);
  return sanitizeUser({ ...target, role: nextRole });
}

export async function updateUserPassword(userId: string, newPassword: string): Promise<void> {
  const passwordHash = await hashPassword(newPassword);
  if (!isMysqlConfigured()) {
    await withLocalDbWrite((state) => {
      const target = state.users.find((u) => u.id === userId);
      if (!target) throw new Error('Usuario no encontrado.');
      target.passwordHash = passwordHash;
    });
    return;
  }

  await ensureMysqlSeeded();
  const target = await getUserById(userId);
  if (!target) throw new Error('Usuario no encontrado.');
  const pool = getMysqlPool();
  await pool.execute('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId]);
}

export async function deleteRaffleById(raffleId: string): Promise<{ deletedTitle: string }> {
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      const idx = state.raffles.findIndex((r) => r.id === raffleId);
      if (idx === -1) throw new Error('Rifa no encontrada.');
      const deletedTitle = state.raffles[idx].title;
      state.raffles.splice(idx, 1);
      state.packs = state.packs.filter((p) => p.raffleId !== raffleId);
      state.orders = state.orders.filter((o) => o.raffleId !== raffleId);
      state.tickets = state.tickets.filter((t) => t.raffleId !== raffleId);
      if (state.reminders) {
        state.reminders = state.reminders.filter((r) => r.raffleId !== raffleId);
      }
      return { deletedTitle };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    'SELECT title FROM raffles WHERE id = ? LIMIT 1',
    [raffleId]
  );
  if (!rows[0]) throw new Error('Rifa no encontrada.');
  const deletedTitle = String(rows[0].title);
  await pool.execute('DELETE FROM raffles WHERE id = ?', [raffleId]);
  return { deletedTitle };
}

export async function replaceRafflePacks(
  raffleId: string,
  packs: Array<{ label: string; quantity: number; price: number; isFeatured?: boolean }>
): Promise<RafflePublicSummary> {
  const sorted = [...packs]
    .map((p) => ({
      id: crypto.randomUUID(),
      raffleId,
      label: p.label.trim() || `${p.quantity} ${p.quantity === 1 ? 'Ticket' : 'Tickets'}`,
      quantity: Math.round(Number(p.quantity)),
      price: Math.round(Number(p.price)),
      isFeatured: Boolean(p.isFeatured),
    }))
    .sort((a, b) => a.quantity - b.quantity);

  // Asegurar máximo 1 pack destacado
  let featuredSeen = false;
  for (const p of sorted) {
    if (p.isFeatured) {
      if (featuredSeen) p.isFeatured = false;
      else featuredSeen = true;
    }
  }

  if (!isMysqlConfigured()) {
    const slug = await withLocalDbWrite((state) => {
      const raffle = state.raffles.find((r) => r.id === raffleId);
      if (!raffle) throw new Error('Rifa no encontrada.');
      state.packs = state.packs.filter((p) => p.raffleId !== raffleId);
      state.packs.push(...sorted);
      return raffle.slug;
    });
    const updated = await getRaffleBySlug(slug);
    if (!updated) throw new Error('Rifa no encontrada.');
    return updated;
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const existing = await getRaffleById(raffleId);
  if (!existing) throw new Error('Rifa no encontrada.');

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('DELETE FROM raffle_packs WHERE raffle_id = ?', [raffleId]);
    for (const p of sorted) {
      await conn.execute(
        `INSERT INTO raffle_packs (id, raffle_id, label, quantity, price, is_featured)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [p.id, p.raffleId, p.label, p.quantity, p.price, p.isFeatured ? 1 : 0]
      );
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const updated = await getRaffleBySlug(existing.slug);
  if (!updated) throw new Error('Rifa no encontrada.');
  return updated;
}

export async function deleteUserById(userId: string): Promise<{ deletedEmail: string }> {
  if (!isMysqlConfigured()) {
    return withLocalDbWrite((state) => {
      const idx = state.users.findIndex((u) => u.id === userId);
      if (idx === -1) throw new Error('Usuario no encontrado.');
      const target = state.users[idx];
      if (target.role === 'SUPERADMIN') {
        throw new Error('No se puede eliminar una cuenta SUPERADMIN.');
      }
      const deletedEmail = target.email;
      state.users.splice(idx, 1);
      state.orders = state.orders.filter((o) => o.userId !== userId);
      state.tickets = state.tickets.filter((t) => t.userId !== userId);
      for (const r of state.raffles) {
        if (r.winnerUserId === userId) r.winnerUserId = null;
      }
      return { deletedEmail };
    });
  }

  await ensureMysqlSeeded();
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.query<mysql.RowDataPacket[]>(
      'SELECT email, role FROM users WHERE id = ? FOR UPDATE',
      [userId]
    );
    if (!rows[0]) throw new Error('Usuario no encontrado.');
    if (String(rows[0].role) === 'SUPERADMIN') {
      throw new Error('No se puede eliminar una cuenta SUPERADMIN.');
    }
    const deletedEmail = String(rows[0].email);
    await conn.execute('UPDATE orders SET confirmed_by_id = NULL WHERE confirmed_by_id = ?', [
      userId,
    ]);
    await conn.execute('UPDATE raffles SET winner_user_id = NULL WHERE winner_user_id = ?', [
      userId,
    ]);
    await conn.execute('DELETE FROM users WHERE id = ?', [userId]);
    await conn.commit();
    return { deletedEmail };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
