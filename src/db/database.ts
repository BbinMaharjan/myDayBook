import * as SQLite from 'expo-sqlite';

let dbRef: SQLite.SQLiteDatabase | null = null;

const CREATE_INCOME_TABLE = `
CREATE TABLE IF NOT EXISTS income (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount >= 0),
  category TEXT NOT NULL,
  payment_type TEXT NOT NULL CHECK(payment_type IN ('Cash', 'Bank')),
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);`;

const CREATE_EXPENSE_TABLE = `
CREATE TABLE IF NOT EXISTS expense (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL CHECK(amount >= 0),
  category TEXT NOT NULL,
  payment_type TEXT NOT NULL CHECK(payment_type IN ('Cash', 'Bank')),
  notes TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);`;

const CREATE_SUMMARY_TABLE = `
CREATE TABLE IF NOT EXISTS monthly_summary (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  month TEXT NOT NULL,
  year INTEGER NOT NULL,
  total_income REAL DEFAULT 0,
  total_expense REAL DEFAULT 0,
  opening_balance REAL DEFAULT 0,
  closing_balance REAL DEFAULT 0,
  cash_balance REAL DEFAULT 0,
  bank_balance REAL DEFAULT 0,
  UNIQUE(month, year)
);`;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbRef) {
    return dbRef;
  }

  dbRef = await SQLite.openDatabaseAsync('daily_cash_book.db');
  return dbRef;
}

export async function initDatabase(): Promise<void> {
  const db = await getDatabase();
  await db.execAsync(CREATE_INCOME_TABLE);
  await db.execAsync(CREATE_EXPENSE_TABLE);
  await db.execAsync(CREATE_SUMMARY_TABLE);
}
