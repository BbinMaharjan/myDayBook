import React from 'react';
import {Alert, FlatList, Text, View} from 'react-native';
import {Button, Card, TextInput} from 'react-native-paper';
import {ScreenContainer} from '../../components/ScreenContainer';
import {TransactionFormModal, type TransactionFormValues} from '../../components/TransactionFormModal';
import {
  deleteTransaction,
  getCombinedTransactions,
  updateTransaction,
  type CombinedTransaction,
} from '../../db/repository';
import type {PaymentType} from '../../db/types';
import {formatCurrency} from '../../utils/format';
import {useAppStore} from '../../store/useAppStore';
import {EXPENSE_CATEGORIES, INCOME_CATEGORIES} from '../../utils/transactionCategories';

export function TransactionsScreen() {
  const currency = useAppStore(state => state.currency);
  const [items, setItems] = React.useState<CombinedTransaction[]>([]);
  const [search, setSearch] = React.useState('');
  const [month, setMonth] = React.useState('');
  const [category, setCategory] = React.useState('');
  const [paymentType, setPaymentType] = React.useState<'' | PaymentType>('');
  const [startDate, setStartDate] = React.useState('');
  const [endDate, setEndDate] = React.useState('');
  const [modalVisible, setModalVisible] = React.useState(false);
  const [editing, setEditing] = React.useState<CombinedTransaction | null>(null);

  const load = React.useCallback(async () => {
    const list = await getCombinedTransactions({search, month, category, paymentType, startDate, endDate});
    setItems(list);
  }, [category, endDate, month, paymentType, search, startDate]);

  React.useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onDelete = (item: CombinedTransaction) => {
    Alert.alert('Delete transaction', 'Are you sure you want to delete this record?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTransaction(item.kind, item.id)
            .then(() => load())
            .catch(() => undefined);
        },
      },
    ]);
  };

  const onSubmit = async (values: TransactionFormValues) => {
    if (!editing) {
      return;
    }
    await updateTransaction(editing.kind, editing.id, {
      date: values.date,
      title: values.title,
      amount: Number(values.amount),
      category: values.category,
      payment_type: values.payment_type,
      notes: values.notes,
    });
    await load();
  };

  return (
    <ScreenContainer title="Transactions" subtitle="Combined income and expense history">
      <TextInput mode="outlined" label="Search" value={search} onChangeText={setSearch} />
      <TextInput mode="outlined" label="Month (YYYY-MM)" value={month} onChangeText={setMonth} />
      <TextInput mode="outlined" label="Category" value={category} onChangeText={setCategory} />
      <TextInput
        mode="outlined"
        label="Payment Type (Cash/Bank)"
        value={paymentType}
        onChangeText={value => setPaymentType(value === 'Bank' ? 'Bank' : value === 'Cash' ? 'Cash' : '')}
      />
      <TextInput mode="outlined" label="Start Date (YYYY-MM-DD)" value={startDate} onChangeText={setStartDate} />
      <TextInput mode="outlined" label="End Date (YYYY-MM-DD)" value={endDate} onChangeText={setEndDate} />
      <Card>
        <Card.Content>
          <Button onPress={() => load()}>Apply Filters</Button>
        </Card.Content>
      </Card>
      <FlatList
        data={items}
        keyExtractor={item => `${item.kind}-${item.id}`}
        renderItem={({item}) => (
          <Card style={{marginBottom: 8, borderLeftWidth: 4, borderLeftColor: item.kind === 'income' ? '#22C55E' : '#EF4444'}}>
            <Card.Content>
              <Text>{item.title}</Text>
              <Text>{item.date} | {item.category} | {item.payment_type}</Text>
              <Text>{item.kind === 'income' ? '+' : '-'} {formatCurrency(item.amount, currency)}</Text>
              <View style={{flexDirection: 'row', gap: 8, marginTop: 8}}>
                <Button
                  onPress={() => {
                    setEditing(item);
                    setModalVisible(true);
                  }}>
                  Edit
                </Button>
                <Button textColor="#dc2626" onPress={() => onDelete(item)}>
                  Delete
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}
      />
      <TransactionFormModal
        visible={modalVisible}
        title={editing ? `Edit ${editing.kind}` : 'Edit'}
        initialRecord={editing}
        defaultCategory="Other"
        categories={[...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]}
        onDismiss={() => {
          setModalVisible(false);
          setEditing(null);
        }}
        onSubmit={onSubmit}
      />
    </ScreenContainer>
  );
}
