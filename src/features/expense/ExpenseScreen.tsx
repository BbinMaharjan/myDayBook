import React from 'react';
import {Alert, FlatList, Text, View} from 'react-native';
import {Button, Card, TextInput} from 'react-native-paper';
import {ScreenContainer} from '../../components/ScreenContainer';
import {TransactionFormModal, type TransactionFormValues} from '../../components/TransactionFormModal';
import {createTransaction, deleteTransaction, getTransactions, updateTransaction} from '../../db/repository';
import type {TransactionRecord} from '../../db/types';
import {formatCurrency} from '../../utils/format';
import {useAppStore} from '../../store/useAppStore';
import {EXPENSE_CATEGORIES} from '../../utils/transactionCategories';

export function ExpenseScreen() {
  const currency = useAppStore(state => state.currency);
  const [items, setItems] = React.useState<TransactionRecord[]>([]);
  const [search, setSearch] = React.useState('');
  const [month, setMonth] = React.useState(new Date().toISOString().slice(0, 7));
  const [modalVisible, setModalVisible] = React.useState(false);
  const [editing, setEditing] = React.useState<TransactionRecord | null>(null);

  const load = React.useCallback(async () => {
    const list = await getTransactions('expense', {search, month});
    setItems(list);
  }, [search, month]);

  React.useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const onSubmit = async (values: TransactionFormValues) => {
    const payload = {
      date: values.date,
      title: values.title.trim(),
      amount: Number(values.amount),
      category: values.category.trim(),
      payment_type: values.payment_type,
      notes: values.notes.trim(),
    };
    if (editing) {
      await updateTransaction('expense', editing.id, payload);
    } else {
      await createTransaction('expense', payload);
    }
    setEditing(null);
    await load();
  };

  const onDelete = (id: number) => {
    Alert.alert('Delete expense', 'Are you sure you want to delete this entry?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTransaction('expense', id)
            .then(() => load())
            .catch(() => undefined);
        },
      },
    ]);
  };

  return (
    <ScreenContainer title="Expense" subtitle="Add, edit, and search monthly expenses">
      <TextInput mode="outlined" label="Search" value={search} onChangeText={setSearch} />
      <TextInput mode="outlined" label="Month (YYYY-MM)" value={month} onChangeText={setMonth} />
      <Card>
        <Card.Content>
          <Button
            mode="contained"
            onPress={() => {
              setEditing(null);
              setModalVisible(true);
            }}>
            Add Expense
          </Button>
        </Card.Content>
      </Card>
      <FlatList
        data={items}
        keyExtractor={item => `${item.id}`}
        renderItem={({item}) => (
          <Card style={{marginBottom: 8}}>
            <Card.Content>
              <Text>{item.title}</Text>
              <Text>{item.date}</Text>
              <Text>{formatCurrency(item.amount, currency)} | {item.category} | {item.payment_type}</Text>
              <View style={{flexDirection: 'row', gap: 8, marginTop: 8}}>
                <Button
                  onPress={() => {
                    setEditing(item);
                    setModalVisible(true);
                  }}>
                  Edit
                </Button>
                <Button textColor="#dc2626" onPress={() => onDelete(item.id)}>
                  Delete
                </Button>
              </View>
            </Card.Content>
          </Card>
        )}
      />
      <TransactionFormModal
        visible={modalVisible}
        title={editing ? 'Edit Expense' : 'Add Expense'}
        initialRecord={editing}
        defaultCategory="Food"
        categories={EXPENSE_CATEGORIES}
        onDismiss={() => {
          setEditing(null);
          setModalVisible(false);
        }}
        onSubmit={onSubmit}
      />
    </ScreenContainer>
  );
}
