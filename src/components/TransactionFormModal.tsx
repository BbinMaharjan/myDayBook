import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Button, HelperText, Menu, Modal, Portal, SegmentedButtons, TextInput} from 'react-native-paper';

import type {PaymentType, TransactionRecord} from '../db/types';

export type TransactionFormValues = {
  date: string;
  title: string;
  amount: string;
  category: string;
  payment_type: PaymentType;
  notes: string;
};

const initialValues: TransactionFormValues = {
  date: new Date().toISOString().slice(0, 10),
  title: '',
  amount: '',
  category: '',
  payment_type: 'Cash',
  notes: '',
};

type TransactionFormModalProps = {
  visible: boolean;
  title: string;
  initialRecord?: TransactionRecord | null;
  defaultCategory: string;
  categories: readonly string[];
  onDismiss: () => void;
  onSubmit: (values: TransactionFormValues) => Promise<void>;
};

export function TransactionFormModal({
  visible,
  title,
  initialRecord,
  defaultCategory,
  categories,
  onDismiss,
  onSubmit,
}: TransactionFormModalProps) {
  const [values, setValues] = useState<TransactionFormValues>({
    ...initialValues,
    category: defaultCategory,
  });
  const [saving, setSaving] = useState(false);
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof TransactionFormValues, string>>>({});

  useEffect(() => {
    if (!visible) {
      return;
    }
    if (initialRecord) {
      setValues({
        date: initialRecord.date,
        title: initialRecord.title,
        amount: `${initialRecord.amount}`,
        category: initialRecord.category,
        payment_type: initialRecord.payment_type,
        notes: initialRecord.notes ?? '',
      });
      return;
    }
    setValues({...initialValues, category: defaultCategory});
  }, [defaultCategory, initialRecord, visible]);

  const setField = (key: keyof TransactionFormValues, value: string) => {
    setValues(prev => ({...prev, [key]: value}));
    setErrors(prev => ({...prev, [key]: undefined}));
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof TransactionFormValues, string>> = {};
    if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
      nextErrors.date = 'Date must be in YYYY-MM-DD format.';
    }
    if (!values.title.trim()) {
      nextErrors.title = 'Title is required.';
    } else if (values.title.trim().length < 2) {
      nextErrors.title = 'Title must be at least 2 characters.';
    }
    const parsedAmount = Number(values.amount);
    if (!values.amount || Number.isNaN(parsedAmount)) {
      nextErrors.amount = 'Enter a valid numeric amount.';
    } else if (parsedAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than 0.';
    }
    if (!values.category.trim()) {
      nextErrors.category = 'Please select a category.';
    }
    if (values.notes.length > 200) {
      nextErrors.notes = 'Notes should be within 200 characters.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = async () => {
    if (!validate()) {
      return;
    }
    setSaving(true);
    try {
      await onSubmit(values);
      onDismiss();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Portal>
      <Modal visible={visible} onDismiss={onDismiss} contentContainerStyle={styles.modal}>
        <Text style={styles.title}>{title}</Text>
        <TextInput
          mode="outlined"
          label="Date (YYYY-MM-DD)"
          value={values.date}
          onChangeText={v => setField('date', v)}
          error={Boolean(errors.date)}
          style={styles.input}
        />
        <HelperText type="error" visible={Boolean(errors.date)}>
          {errors.date}
        </HelperText>
        <TextInput
          mode="outlined"
          label="Title"
          value={values.title}
          onChangeText={v => setField('title', v)}
          error={Boolean(errors.title)}
          style={styles.input}
        />
        <HelperText type="error" visible={Boolean(errors.title)}>
          {errors.title}
        </HelperText>
        <TextInput
          mode="outlined"
          label="Amount"
          keyboardType="numeric"
          value={values.amount}
          onChangeText={v => setField('amount', v)}
          error={Boolean(errors.amount)}
          style={styles.input}
        />
        <HelperText type="error" visible={Boolean(errors.amount)}>
          {errors.amount}
        </HelperText>
        <Menu
          visible={categoryMenuVisible}
          onDismiss={() => setCategoryMenuVisible(false)}
          anchor={
            <Button mode="outlined" onPress={() => setCategoryMenuVisible(true)} style={styles.input}>
              Category: {values.category || 'Select'}
            </Button>
          }>
          {categories.map(category => (
            <Menu.Item
              key={category}
              title={category}
              onPress={() => {
                setField('category', category);
                setCategoryMenuVisible(false);
              }}
            />
          ))}
        </Menu>
        <HelperText type="error" visible={Boolean(errors.category)}>
          {errors.category}
        </HelperText>
        <TextInput
          mode="outlined"
          label="Payment Type"
          value={values.payment_type}
          onChangeText={v => setField('payment_type', v === 'Bank' ? 'Bank' : 'Cash')}
          style={styles.input}
        />
        <SegmentedButtons
          value={values.payment_type}
          onValueChange={value => setField('payment_type', value === 'Bank' ? 'Bank' : 'Cash')}
          buttons={[
            {value: 'Cash', label: 'Cash'},
            {value: 'Bank', label: 'Bank'},
          ]}
          style={styles.input}
        />
        <TextInput mode="outlined" label="Notes" value={values.notes} onChangeText={v => setField('notes', v)} multiline style={styles.input} />
        <HelperText type="error" visible={Boolean(errors.notes)}>
          {errors.notes}
        </HelperText>
        <View style={styles.actions}>
          <Button onPress={onDismiss}>Cancel</Button>
          <Button mode="contained" onPress={submit} loading={saving} disabled={saving}>
            Save
          </Button>
        </View>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {backgroundColor: '#fff', margin: 16, padding: 16, borderRadius: 12},
  title: {fontSize: 18, fontWeight: '700', marginBottom: 12},
  input: {marginBottom: 8},
  actions: {marginTop: 8, flexDirection: 'row', justifyContent: 'flex-end', gap: 8},
});
