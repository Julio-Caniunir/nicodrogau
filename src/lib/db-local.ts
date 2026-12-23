import fs from 'node:fs/promises';
import path from 'node:path';
import { buildInitialSeed, type LocalDatabaseState } from '@/lib/seed-data';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'local-db.json');

declare global {
  // eslint-disable-next-line no-var
  var __localDbMutex: Promise<void> | undefined;
}

async function ensureDbFile(): Promise<LocalDatabaseState> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    return JSON.parse(raw) as LocalDatabaseState;
  } catch {
    const seed = await buildInitialSeed();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
}

export async function withLocalDbRead<T>(
  fn: (state: LocalDatabaseState) => Promise<T> | T
): Promise<T> {
  const prev = globalThis.__localDbMutex || Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((res) => {
    release = res;
  });
  globalThis.__localDbMutex = prev.then(() => next);
  await prev;
  try {
    const state = await ensureDbFile();
    return await fn(state);
  } finally {
    release();
  }
}

export async function withLocalDbWrite<T>(
  fn: (state: LocalDatabaseState) => Promise<T> | T
): Promise<T> {
  const prev = globalThis.__localDbMutex || Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((res) => {
    release = res;
  });
  globalThis.__localDbMutex = prev.then(() => next);
  await prev;
  try {
    const state = await ensureDbFile();
    const result = await fn(state);
    const tmpFile = `${DB_FILE}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf8');
    await fs.rename(tmpFile, DB_FILE);
    return result;
  } finally {
    release();
  }
}
