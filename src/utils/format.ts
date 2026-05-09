export function formatCurrency(amount: number, currency = 'NPR'): string {
  return `${currency} ${amount.toFixed(2)}`;
}

export function currentMonthKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  return `${year}-${month}`;
}

export function currentYear(date = new Date()): number {
  return date.getFullYear();
}
