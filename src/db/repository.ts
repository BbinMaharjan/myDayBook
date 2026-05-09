import {getDatabase} from './database';
import type {MonthlySummary, PaymentType, TransactionKind, TransactionRecord} from './types';

export type TransactionInput = {
  date: string;
  title: string;
  amount: number;
  category: string;
  payment_type: PaymentType;
  notes?: string;
};

export type TransactionFilter = {
  search?: string;
  month?: string;
  category?: string;
  paymentType?: PaymentType | '';
  startDate?: string;
  endDate?: string;
};

function createWhereClause(filter?: TransactionFilter): {where: string; args: (string | number)[]} {
  if (!filter) {
    return {where: '', args: []};
  }

  const clauses: string[] = [];
  const args: (string | number)[] = [];

  if (filter.search) {
    clauses.push('(title LIKE ? OR notes LIKE ?)');
    args.push(`%${filter.search}%`, `%${filter.search}%`);
  }
  if (filter.month) {
    clauses.push('substr(date, 1, 7) = ?');
    args.push(filter.month);
  }
  if (filter.category) {
    clauses.push('category = ?');
    args.push(filter.category);
  }
  if (filter.paymentType) {
    clauses.push('payment_type = ?');
    args.push(filter.paymentType);
  }
  if (filter.startDate) {
    clauses.push('date >= ?');
    args.push(filter.startDate);
  }
  if (filter.endDate) {
    clauses.push('date <= ?');
    args.push(filter.endDate);
  }

  if (!clauses.length) {
    return {where: '', args: []};
  }
  return {where: `WHERE ${clauses.join(' AND ')}`, args};
}

export async function createTransaction(kind: TransactionKind, payload: TransactionInput): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `INSERT INTO ${kind} (date, title, amount, category, payment_type, notes) VALUES (?, ?, ?, ?, ?, ?)`,
    [payload.date, payload.title, payload.amount, payload.category, payload.payment_type, payload.notes ?? ''],
  );
}

export async function updateTransaction(kind: TransactionKind, id: number, payload: TransactionInput): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    `UPDATE ${kind} SET date = ?, title = ?, amount = ?, category = ?, payment_type = ?, notes = ? WHERE id = ?`,
    [payload.date, payload.title, payload.amount, payload.category, payload.payment_type, payload.notes ?? '', id],
  );
}

export async function deleteTransaction(kind: TransactionKind, id: number): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(`DELETE FROM ${kind} WHERE id = ?`, [id]);
}

export async function getTransactions(kind: TransactionKind, filter?: TransactionFilter): Promise<TransactionRecord[]> {
  const db = await getDatabase();
  const {where, args} = createWhereClause(filter);
  return db.getAllAsync<TransactionRecord>(`SELECT * FROM ${kind} ${where} ORDER BY date DESC, id DESC`, args);
}

export type CombinedTransaction = TransactionRecord & {kind: TransactionKind};

export async function getCombinedTransactions(filter?: TransactionFilter): Promise<CombinedTransaction[]> {
  const db = await getDatabase();
  const {where, args} = createWhereClause(filter);
  return db.getAllAsync<CombinedTransaction>(
    `
      SELECT id, date, title, amount, category, payment_type, notes, created_at, 'income' AS kind FROM income ${where}
      UNION ALL
      SELECT id, date, title, amount, category, payment_type, notes, created_at, 'expense' AS kind FROM expense ${where}
      ORDER BY date DESC, id DESC
    `,
    [...args, ...args],
  );
}

export async function getDashboardTotals(month: string): Promise<{
  income: number;
  expense: number;
  balance: number;
  cash: number;
  bank: number;
}> {
  const db = await getDatabase();
  const incomeRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM income WHERE substr(date, 1, 7) = ?`,
    [month],
  );
  const expenseRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM expense WHERE substr(date, 1, 7) = ?`,
    [month],
  );
  const cashIncomeRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM income WHERE substr(date, 1, 7) = ? AND payment_type = 'Cash'`,
    [month],
  );
  const cashExpenseRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM expense WHERE substr(date, 1, 7) = ? AND payment_type = 'Cash'`,
    [month],
  );
  const bankIncomeRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM income WHERE substr(date, 1, 7) = ? AND payment_type = 'Bank'`,
    [month],
  );
  const bankExpenseRow = await db.getFirstAsync<{total: number}>(
    `SELECT IFNULL(SUM(amount), 0) AS total FROM expense WHERE substr(date, 1, 7) = ? AND payment_type = 'Bank'`,
    [month],
  );

  const income = Number(incomeRow?.total ?? 0);
  const expense = Number(expenseRow?.total ?? 0);
  const cash = Number(cashIncomeRow?.total ?? 0) - Number(cashExpenseRow?.total ?? 0);
  const bank = Number(bankIncomeRow?.total ?? 0) - Number(bankExpenseRow?.total ?? 0);

  return {income, expense, balance: income - expense, cash, bank};
}

export async function getCategoryExpenseTotals(month: string): Promise<Array<{category: string; total: number}>> {
  const db = await getDatabase();
  return db.getAllAsync<{category: string; total: number}>(
    `SELECT category, IFNULL(SUM(amount), 0) AS total FROM expense WHERE substr(date, 1, 7) = ? GROUP BY category ORDER BY total DESC`,
    [month],
  );
}

export async function getYearlySummary(year: string): Promise<Array<{month: string; income: number; expense: number}>> {
  const db = await getDatabase();
  return db.getAllAsync<{month: string; income: number; expense: number}>(
    `
      SELECT m.month AS month,
             IFNULL(i.total_income, 0) AS income,
             IFNULL(e.total_expense, 0) AS expense
      FROM (
        SELECT DISTINCT substr(date, 1, 7) AS month FROM income WHERE substr(date, 1, 4) = ?
        UNION
        SELECT DISTINCT substr(date, 1, 7) AS month FROM expense WHERE substr(date, 1, 4) = ?
      ) m
      LEFT JOIN (
        SELECT substr(date, 1, 7) AS month, SUM(amount) AS total_income
        FROM income WHERE substr(date, 1, 4) = ? GROUP BY substr(date, 1, 7)
      ) i ON i.month = m.month
      LEFT JOIN (
        SELECT substr(date, 1, 7) AS month, SUM(amount) AS total_expense
        FROM expense WHERE substr(date, 1, 4) = ? GROUP BY substr(date, 1, 7)
      ) e ON e.month = m.month
      ORDER BY m.month ASC
    `,
    [year, year, year, year],
  );
}

export async function refreshMonthlySummary(month: string, year: number): Promise<void> {
  const totals = await getDashboardTotals(month);
  const db = await getDatabase();
  await db.runAsync(
    `
      INSERT INTO monthly_summary (month, year, total_income, total_expense, opening_balance, closing_balance, cash_balance, bank_balance)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
      ON CONFLICT(month, year) DO UPDATE SET
        total_income = excluded.total_income,
        total_expense = excluded.total_expense,
        closing_balance = excluded.closing_balance,
        cash_balance = excluded.cash_balance,
        bank_balance = excluded.bank_balance
    `,
    [month, year, totals.income, totals.expense, totals.balance, totals.cash, totals.bank],
  );
}

export async function getMonthlySummaries(year: number): Promise<MonthlySummary[]> {
  const db = await getDatabase();
  return db.getAllAsync<MonthlySummary>(
    `SELECT * FROM monthly_summary WHERE year = ? ORDER BY id DESC`,
    [year],
  );
}

export async function resetAllData(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM income');
  await db.runAsync('DELETE FROM expense');
  await db.runAsync('DELETE FROM monthly_summary');
}
