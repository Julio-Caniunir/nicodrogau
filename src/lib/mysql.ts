import mysql from 'mysql2/promise';

/**
 * Conector Singleton ligero para MySQL / MariaDB en cPanel / CloudLinux.
 * Evita fugas de conexiones y saturacion de NPROC.
 */
declare global {
  // eslint-disable-next-line no-var
  var __nicodograuMysqlPool: mysql.Pool | undefined;
}

export function isMysqlConfigured(): boolean {
  return Boolean(process.env.DB_NAME && process.env.DB_USER);
}

export function getMysqlPool(): mysql.Pool {
  if (!isMysqlConfigured()) {
    throw new Error('MySQL no está configurado en .env (DB_NAME / DB_USER).');
  }

  if (!globalThis.__nicodograuMysqlPool) {
    globalThis.__nicodograuMysqlPool = mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      charset: 'utf8mb4',
      timezone: 'Z',
    });
  }

  return globalThis.__nicodograuMysqlPool;
}
