import React from 'react';
import {FlatList, Text} from 'react-native';
import {Button, Card, TextInput} from 'react-native-paper';

import {ScreenContainer} from '../../components/ScreenContainer';
import {getMonthlySummaries, refreshMonthlySummary} from '../../db/repository';
import type {MonthlySummary} from '../../db/types';
import {formatNepaliMonthLabel, NEPALI_MONTHS} from '../../utils/nepaliMonths';
import {formatCurrency} from '../../utils/format';
import {useAppStore} from '../../store/useAppStore';

export function MonthlySummaryScreen() {
  const currency = useAppStore(state => state.currency);
  const [year, setYear] = React.useState(`${new Date().getFullYear()}`);
  const [rows, setRows] = React.useState<MonthlySummary[]>([]);

  const load = React.useCallback(async () => {
    const list = await getMonthlySummaries(Number(year));
    setRows(list);
  }, [year]);

  React.useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const generate = async () => {
    const tasks = NEPALI_MONTHS.map((_, idx) => {
      const month = `${year}-${`${idx + 1}`.padStart(2, '0')}`;
      return refreshMonthlySummary(month, Number(year));
    });
    await Promise.all(tasks);
    await load();
  };

  return (
    <ScreenContainer title="Monthly Cash Book" subtitle="12-month summary table">
      <TextInput mode="outlined" label="Year (YYYY)" value={year} onChangeText={setYear} />
      <Button mode="contained" onPress={() => generate()}>
        Refresh Year Summary
      </Button>
      <FlatList
        data={rows}
        keyExtractor={item => `${item.month}-${item.year}`}
        renderItem={({item}) => (
          <Card style={{marginBottom: 8}}>
            <Card.Content>
              <Text>{formatNepaliMonthLabel(item.month)}</Text>
              <Text>Income: {formatCurrency(item.total_income, currency)}</Text>
              <Text>Expense: {formatCurrency(item.total_expense, currency)}</Text>
              <Text>Opening: {formatCurrency(item.opening_balance, currency)}</Text>
              <Text>Closing: {formatCurrency(item.closing_balance, currency)}</Text>
              <Text>Cash: {formatCurrency(item.cash_balance, currency)}</Text>
              <Text>Bank: {formatCurrency(item.bank_balance, currency)}</Text>
            </Card.Content>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}
