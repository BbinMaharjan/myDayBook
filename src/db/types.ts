export type PaymentType = 'Cash' | 'Bank';

export type TransactionKind = 'income' | 'expense';

export type TransactionRecord = {
  id: number;
  date: string;
  title: string;
  amount: number;
  category: string;
  payment_type: PaymentType;
  notes?: string;
  created_at: string;
};

export type MonthlySummary = {
  id: number;
  month: string;
  year: number;
  total_income: number;
  total_expense: number;
  opening_balance: number;
  closing_balance: number;
  cash_balance: number;
  bank_balance: number;
};
