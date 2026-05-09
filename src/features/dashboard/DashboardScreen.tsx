import React from 'react';
import {FlatList, Text} from 'react-native';
import {SummaryCard} from '../../components/SummaryCard';
import {ScreenContainer} from '../../components/ScreenContainer';
import {getCombinedTransactions, getDashboardTotals} from '../../db/repository';
import {useAppStore} from '../../store/useAppStore';
import {currentMonthKey, formatCurrency} from '../../utils/format';
import {Card} from 'react-native-paper';

export function DashboardScreen() {
  const currency = useAppStore(state => state.currency);
  const [month] = React.useState(currentMonthKey());
  const [totals, setTotals] = React.useState({income: 0, expense: 0, balance: 0, cash: 0, bank: 0});
  const [recent, setRecent] = React.useState<Array<{id: number; title: string; amount: number; date: string; kind: string}>>([]);

  React.useEffect(() => {
    Promise.all([getDashboardTotals(month), getCombinedTransactions({month})])
      .then(([totalData, transactions]) => {
        setTotals(totalData);
        setRecent(transactions.slice(0, 8));
      })
      .catch(() => undefined);
  }, [month]);

  return (
    <ScreenContainer title="Daily Cash Book" subtitle="Overview of this month">
      <SummaryCard label="Total Income" value={formatCurrency(totals.income, currency)} />
      <SummaryCard label="Total Expense" value={formatCurrency(totals.expense, currency)} />
      <SummaryCard label="Remaining Balance" value={formatCurrency(totals.balance, currency)} />
      <SummaryCard label="Cash in Hand" value={formatCurrency(totals.cash, currency)} />
      <SummaryCard label="Bank Balance" value={formatCurrency(totals.bank, currency)} />
      <Text style={{fontWeight: '700', marginTop: 8}}>Recent Transactions</Text>
      <FlatList
        data={recent}
        keyExtractor={item => `${item.kind}-${item.id}`}
        renderItem={({item}) => (
          <Card style={{marginBottom: 8}}>
            <Card.Content>
              <Text>{item.title}</Text>
              <Text>{item.date}</Text>
              <Text>{item.kind === 'income' ? '+' : '-'} {formatCurrency(item.amount, currency)}</Text>
            </Card.Content>
          </Card>
        )}
      />
    </ScreenContainer>
  );
}
