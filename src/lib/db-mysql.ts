import crypto from 'node:crypto';
import type mysql from 'mysql2/promise';
import { getMysqlPool, isMysqlConfigured } from '@/lib/mysql';
import { buildInitialSeed } from '@/lib/seed-data';

declare global {
  // eslint-disable-next-line no-var
  var __mysqlSeedChecked: boolean | undefined;
}

const MYSQL_SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) NOT NULL,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    rut VARCHAR(30) DEFAULT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('USER', 'ADMIN', 'SUPERADMIN') NOT NULL DEFAULT 'USER',
    email_verified_at DATETIME(3) DEFAULT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_users_email (email),
    KEY idx_users_phone (phone)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS bank_accounts (
    id VARCHAR(36) NOT NULL,
    bank_name VARCHAR(100) NOT NULL,
    account_type VARCHAR(80) NOT NULL,
    account_number VARCHAR(80) NOT NULL,
    holder_name VARCHAR(120) NOT NULL,
    holder_rut VARCHAR(30) NOT NULL,
    email VARCHAR(160) NOT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS raffles (
    id VARCHAR(36) NOT NULL,
    slug VARCHAR(140) NOT NULL,
    title VARCHAR(180) NOT NULL,
    subtitle VARCHAR(240) NOT NULL,
    description TEXT NOT NULL,
    prize_image_url MEDIUMTEXT DEFAULT NULL,
    gallery_images MEDIUMTEXT DEFAULT NULL,
    ticket_price INT NOT NULL,
    total_tickets INT NOT NULL,
    number_padding INT NOT NULL DEFAULT 4,
    selection_mode ENUM('RANDOM', 'MANUAL', 'BOTH') NOT NULL DEFAULT 'BOTH',
    reservation_minutes INT NOT NULL DEFAULT 30,
    status ENUM('DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED', 'DRAWN') NOT NULL DEFAULT 'DRAFT',
    starts_at DATETIME(3) DEFAULT NULL,
    draw_date DATETIME(3) NOT NULL,
    bank_account_id VARCHAR(36) DEFAULT NULL,
    draw_method ENUM('LIVE_LOCK', 'OFFICIAL_LOTTERY', 'PROVABLY_FAIR') NOT NULL DEFAULT 'PROVABLY_FAIR',
    commit_hash VARCHAR(128) DEFAULT NULL,
    server_seed VARCHAR(128) DEFAULT NULL,
    server_seed_revealed VARCHAR(128) DEFAULT NULL,
    external_seed VARCHAR(255) DEFAULT NULL,
    external_source VARCHAR(160) DEFAULT NULL,
    roster_hash VARCHAR(128) DEFAULT NULL,
    winner_number VARCHAR(16) DEFAULT NULL,
    winner_user_id VARCHAR(36) DEFAULT NULL,
    drawn_at DATETIME(3) DEFAULT NULL,
    is_featured TINYINT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_raffles_slug (slug),
    KEY idx_raffles_status (status),
    CONSTRAINT fk_raffles_bank FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id) ON DELETE SET NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS raffle_packs (
    id VARCHAR(36) NOT NULL,
    raffle_id VARCHAR(36) NOT NULL,
    label VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    price INT NOT NULL,
    is_featured TINYINT(1) NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_packs_raffle (raffle_id),
    CONSTRAINT fk_packs_raffle FOREIGN KEY (raffle_id) REFERENCES raffles (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(36) NOT NULL,
    order_code VARCHAR(32) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    raffle_id VARCHAR(36) NOT NULL,
    ticket_count INT NOT NULL,
    total_amount INT NOT NULL,
    status ENUM('AWAITING_PROOF', 'PENDING_REVIEW', 'CONFIRMED', 'REJECTED', 'EXPIRED') NOT NULL DEFAULT 'AWAITING_PROOF',
    receipt_url VARCHAR(255) DEFAULT NULL,
    transfer_reference VARCHAR(120) DEFAULT NULL,
    admin_note VARCHAR(255) DEFAULT NULL,
    expires_at DATETIME(3) DEFAULT NULL,
    confirmed_at DATETIME(3) DEFAULT NULL,
    confirmed_by_id VARCHAR(36) DEFAULT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_orders_code (order_code),
    KEY idx_orders_status (status),
    KEY idx_orders_raffle (raffle_id),
    KEY idx_orders_user (user_id),
    CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_orders_raffle FOREIGN KEY (raffle_id) REFERENCES raffles (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS tickets (
    id VARCHAR(36) NOT NULL,
    raffle_id VARCHAR(36) NOT NULL,
    order_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    number VARCHAR(16) NOT NULL,
    status ENUM('RESERVED', 'CONFIRMED') NOT NULL DEFAULT 'RESERVED',
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_raffle_number (raffle_id, number),
    KEY idx_tickets_order (order_id),
    KEY idx_tickets_user (user_id),
    CONSTRAINT fk_tickets_raffle FOREIGN KEY (raffle_id) REFERENCES raffles (id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS raffle_reminders (
    id VARCHAR(36) NOT NULL,
    raffle_id VARCHAR(36) NOT NULL,
    email VARCHAR(160) NOT NULL,
    name VARCHAR(120) DEFAULT NULL,
    starting_notified_at DATETIME(3) DEFAULT NULL,
    notified_at DATETIME(3) DEFAULT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_reminder_raffle_email (raffle_id, email),
    KEY idx_reminders_raffle (raffle_id),
    CONSTRAINT fk_reminders_raffle FOREIGN KEY (raffle_id) REFERENCES raffles (id) ON DELETE CASCADE
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id VARCHAR(36) NOT NULL,
    email VARCHAR(160) NOT NULL,
    name VARCHAR(120) DEFAULT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    unsubscribe_token VARCHAR(64) NOT NULL,
    created_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    UNIQUE KEY uq_newsletter_email (email),
    UNIQUE KEY uq_newsletter_token (unsubscribe_token),
    KEY idx_newsletter_active (is_active)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

export async function ensureMysqlSchema(): Promise<void> {
  const pool = getMysqlPool();
  for (const stmt of MYSQL_SCHEMA_STATEMENTS) {
    await pool.query(stmt);
  }
  try {
    await pool.query('ALTER TABLE raffles ADD COLUMN gallery_images MEDIUMTEXT DEFAULT NULL');
  } catch {
    // La columna ya existe
  }
  try {
    await pool.query(
      "ALTER TABLE users MODIFY COLUMN role ENUM('USER', 'ADMIN', 'SUPERADMIN') NOT NULL DEFAULT 'USER'"
    );
  } catch {
    // Ya soporta SUPERADMIN o sin permisos DDL
  }
  try {
    await pool.query(
      'ALTER TABLE raffle_reminders ADD COLUMN starting_notified_at DATETIME(3) DEFAULT NULL AFTER name'
    );
  } catch {
    // La columna ya existe
  }
  try {
    await pool.query(
      'ALTER TABLE raffles ADD COLUMN starts_at DATETIME(3) DEFAULT NULL AFTER draw_date'
    );
  } catch {
    // La columna ya existe
  }
  try {
    await pool.query(
      'ALTER TABLE users ADD COLUMN email_verified_at DATETIME(3) DEFAULT NULL AFTER role'
    );
    // Marcar usuarios existentes (incluyendo admins) como verificados en la migración inicial
    await pool.query(
      'UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL'
    );
  } catch {
    // La columna ya existe
  }
}

export async function ensureMysqlSeeded(): Promise<void> {
  if (!isMysqlConfigured() || globalThis.__mysqlSeedChecked) return;
  const pool = getMysqlPool();

  // Si la base de datos esta vacia, crea las tablas automaticamente antes de sembrar
  await ensureMysqlSchema();

  const [rows] = await pool.query<mysql.RowDataPacket[]>('SELECT COUNT(*) AS cnt FROM users');
  const count = Number(rows[0]?.cnt || 0);
  if (count === 0) {
    const seed = await buildInitialSeed();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const u of seed.users) {
        await conn.execute(
          `INSERT INTO users (id, name, email, phone, rut, password_hash, role, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [u.id, u.name, u.email, u.phone, u.rut, u.passwordHash, u.role, new Date(u.createdAt)]
        );
      }
      for (const b of seed.bankAccounts) {
        await conn.execute(
          `INSERT INTO bank_accounts (id, bank_name, account_type, account_number, holder_name, holder_rut, email, is_active, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            b.id,
            b.bankName,
            b.accountType,
            b.accountNumber,
            b.holderName,
            b.holderRut,
            b.email,
            b.isActive ? 1 : 0,
            new Date(b.createdAt),
          ]
        );
      }
      for (const r of seed.raffles) {
        await conn.execute(
          `INSERT INTO raffles (id, slug, title, subtitle, description, prize_image_url, gallery_images, ticket_price, total_tickets, number_padding, selection_mode, reservation_minutes, status, draw_date, bank_account_id, draw_method, commit_hash, server_seed, server_seed_revealed, external_seed, external_source, roster_hash, winner_number, winner_user_id, drawn_at, is_featured, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            r.id,
            r.slug,
            r.title,
            r.subtitle,
            r.description,
            r.prizeImageUrl,
            JSON.stringify(r.galleryImages || []),
            r.ticketPrice,
            r.totalTickets,
            r.numberPadding,
            r.selectionMode,
            r.reservationMinutes,
            r.status,
            new Date(r.drawDate),
            r.bankAccountId,
            r.drawMethod,
            r.commitHash,
            r.serverSeed,
            r.serverSeedRevealed,
            r.externalSeed,
            r.externalSource,
            r.rosterHash,
            r.winnerNumber,
            r.winnerUserId,
            r.drawnAt ? new Date(r.drawnAt) : null,
            r.isFeatured ? 1 : 0,
            new Date(r.createdAt),
          ]
        );
      }
      for (const p of seed.packs) {
        await conn.execute(
          `INSERT INTO raffle_packs (id, raffle_id, label, quantity, price, is_featured)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [p.id, p.raffleId, p.label, p.quantity, p.price, p.isFeatured ? 1 : 0]
        );
      }
      for (const o of seed.orders) {
        await conn.execute(
          `INSERT INTO orders (id, order_code, user_id, raffle_id, ticket_count, total_amount, status, receipt_url, transfer_reference, admin_note, expires_at, confirmed_at, confirmed_by_id, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            o.id,
            o.orderCode,
            o.userId,
            o.raffleId,
            o.ticketCount,
            o.totalAmount,
            o.status,
            o.receiptUrl,
            o.transferReference,
            o.adminNote,
            o.expiresAt ? new Date(o.expiresAt) : null,
            o.confirmedAt ? new Date(o.confirmedAt) : null,
            o.confirmedById,
            new Date(o.createdAt),
          ]
        );
      }
      for (const t of seed.tickets) {
        await conn.execute(
          `INSERT INTO tickets (id, raffle_id, order_id, user_id, number, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [t.id, t.raffleId, t.orderId, t.userId, t.number, t.status, new Date(t.createdAt)]
        );
      }
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  }
  globalThis.__mysqlSeedChecked = true;
}

export function newUuid(): string {
  return crypto.randomUUID();
}
