-- =============================================================================
-- Base de Datos MySQL / MariaDB para nicodograu.cl
-- Compatible con phpMyAdmin (cPanel) — Motor InnoDB + utf8mb4_unicode_ci
-- Cero dependencias de ORM pesados (diseñado para mysql2/promise Singleton)
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(40) NOT NULL,
  `rut` VARCHAR(30) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('USER', 'ADMIN', 'SUPERADMIN') NOT NULL DEFAULT 'USER',
  `email_verified_at` DATETIME(3) DEFAULT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_phone` (`phone`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `bank_accounts` (
  `id` VARCHAR(36) NOT NULL,
  `bank_name` VARCHAR(100) NOT NULL,
  `account_type` VARCHAR(80) NOT NULL,
  `account_number` VARCHAR(80) NOT NULL,
  `holder_name` VARCHAR(120) NOT NULL,
  `holder_rut` VARCHAR(30) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `raffles` (
  `id` VARCHAR(36) NOT NULL,
  `slug` VARCHAR(140) NOT NULL,
  `title` VARCHAR(180) NOT NULL,
  `subtitle` VARCHAR(240) NOT NULL,
  `description` TEXT NOT NULL,
  `prize_image_url` MEDIUMTEXT DEFAULT NULL,
  `gallery_images` MEDIUMTEXT DEFAULT NULL,
  `ticket_price` INT NOT NULL,
  `total_tickets` INT NOT NULL,
  `number_padding` INT NOT NULL DEFAULT 4,
  `selection_mode` ENUM('RANDOM', 'MANUAL', 'BOTH') NOT NULL DEFAULT 'BOTH',
  `reservation_minutes` INT NOT NULL DEFAULT 30,
  `status` ENUM('DRAFT', 'ACTIVE', 'PAUSED', 'CLOSED', 'DRAWN') NOT NULL DEFAULT 'DRAFT',
  `starts_at` DATETIME(3) DEFAULT NULL,
  `draw_date` DATETIME(3) NOT NULL,
  `bank_account_id` VARCHAR(36) DEFAULT NULL,
  `draw_method` ENUM('LIVE_LOCK', 'OFFICIAL_LOTTERY', 'PROVABLY_FAIR') NOT NULL DEFAULT 'PROVABLY_FAIR',
  `commit_hash` VARCHAR(128) DEFAULT NULL,
  `server_seed` VARCHAR(128) DEFAULT NULL,
  `server_seed_revealed` VARCHAR(128) DEFAULT NULL,
  `external_seed` VARCHAR(255) DEFAULT NULL,
  `external_source` VARCHAR(160) DEFAULT NULL,
  `roster_hash` VARCHAR(128) DEFAULT NULL,
  `winner_number` VARCHAR(16) DEFAULT NULL,
  `winner_user_id` VARCHAR(36) DEFAULT NULL,
  `drawn_at` DATETIME(3) DEFAULT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_raffles_slug` (`slug`),
  KEY `idx_raffles_status` (`status`),
  CONSTRAINT `fk_raffles_bank` FOREIGN KEY (`bank_account_id`) REFERENCES `bank_accounts` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `raffle_packs` (
  `id` VARCHAR(36) NOT NULL,
  `raffle_id` VARCHAR(36) NOT NULL,
  `label` VARCHAR(100) NOT NULL,
  `quantity` INT NOT NULL,
  `price` INT NOT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_packs_raffle` (`raffle_id`),
  CONSTRAINT `fk_packs_raffle` FOREIGN KEY (`raffle_id`) REFERENCES `raffles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(36) NOT NULL,
  `order_code` VARCHAR(32) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `raffle_id` VARCHAR(36) NOT NULL,
  `ticket_count` INT NOT NULL,
  `total_amount` INT NOT NULL,
  `status` ENUM('AWAITING_PROOF', 'PENDING_REVIEW', 'CONFIRMED', 'REJECTED', 'EXPIRED') NOT NULL DEFAULT 'AWAITING_PROOF',
  `receipt_url` VARCHAR(255) DEFAULT NULL,
  `transfer_reference` VARCHAR(120) DEFAULT NULL,
  `admin_note` VARCHAR(255) DEFAULT NULL,
  `expires_at` DATETIME(3) DEFAULT NULL,
  `confirmed_at` DATETIME(3) DEFAULT NULL,
  `confirmed_by_id` VARCHAR(36) DEFAULT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_code` (`order_code`),
  KEY `idx_orders_status` (`status`),
  KEY `idx_orders_raffle` (`raffle_id`),
  KEY `idx_orders_user` (`user_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_orders_raffle` FOREIGN KEY (`raffle_id`) REFERENCES `raffles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tickets` (
  `id` VARCHAR(36) NOT NULL,
  `raffle_id` VARCHAR(36) NOT NULL,
  `order_id` VARCHAR(36) NOT NULL,
  `user_id` VARCHAR(36) NOT NULL,
  `number` VARCHAR(16) NOT NULL,
  `status` ENUM('RESERVED', 'CONFIRMED') NOT NULL DEFAULT 'RESERVED',
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_raffle_number` (`raffle_id`, `number`),
  KEY `idx_tickets_order` (`order_id`),
  KEY `idx_tickets_user` (`user_id`),
  CONSTRAINT `fk_tickets_raffle` FOREIGN KEY (`raffle_id`) REFERENCES `raffles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tickets_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_tickets_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `raffle_reminders` (
  `id` VARCHAR(36) NOT NULL,
  `raffle_id` VARCHAR(36) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `name` VARCHAR(120) DEFAULT NULL,
  `starting_notified_at` DATETIME(3) DEFAULT NULL,
  `notified_at` DATETIME(3) DEFAULT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_reminder_raffle_email` (`raffle_id`, `email`),
  KEY `idx_reminders_raffle` (`raffle_id`),
  CONSTRAINT `fk_reminders_raffle` FOREIGN KEY (`raffle_id`) REFERENCES `raffles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` VARCHAR(36) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `name` VARCHAR(120) DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `unsubscribe_token` VARCHAR(64) NOT NULL,
  `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_newsletter_email` (`email`),
  UNIQUE KEY `uq_newsletter_token` (`unsubscribe_token`),
  KEY `idx_newsletter_active` (`is_active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
