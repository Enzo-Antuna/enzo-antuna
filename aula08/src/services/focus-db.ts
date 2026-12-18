import * as SQLite from 'expo-sqlite';

export type FocusLog = { id: number; habitId: string; seconds: number };
let connection: Promise<SQLite.SQLiteDatabase> | undefined;

async function initialize() {
  const db = await SQLite.openDatabaseAsync('habits.db');
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS focus_logs (id INTEGER PRIMARY KEY, habitId TEXT NOT NULL, seconds INTEGER NOT NULL CHECK(seconds > 0))'
  );
  return db;
}

export function openFocusDb() {
  return connection ??= initialize().catch(error => {
    connection = undefined;
    throw error;
  });
}

export async function saveFocusSession(habitId: string, seconds: number) {
  const db = await openFocusDb();
  await db.runAsync('INSERT INTO focus_logs (habitId, seconds) VALUES (?, ?)', habitId, seconds);
}

export async function listFocusSessions(): Promise<FocusLog[]> {
  const db = await openFocusDb();
  return db.getAllAsync<FocusLog>('SELECT id, habitId, seconds FROM focus_logs ORDER BY id DESC');
}
