export const NEPALI_MONTHS = [
  'Baishakh',
  'Jestha',
  'Ashadh',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Poush',
  'Magh',
  'Falgun',
  'Chaitra',
] as const;

export function nepaliMonthFromKey(monthKey: string): string {
  const monthNumber = Number(monthKey.split('-')[1] ?? '0');
  if (!monthNumber || monthNumber < 1 || monthNumber > 12) {
    return monthKey;
  }
  return NEPALI_MONTHS[monthNumber - 1];
}

export function formatNepaliMonthLabel(monthKey: string): string {
  const nepaliMonth = nepaliMonthFromKey(monthKey);
  return `${nepaliMonth} (${monthKey})`;
}
