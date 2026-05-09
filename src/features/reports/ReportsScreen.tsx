import React from 'react';
import {Dimensions, Text, View} from 'react-native';
import {Button, Card, TextInput} from 'react-native-paper';
import {BarChart, PieChart} from 'react-native-chart-kit';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as XLSX from 'xlsx';
import {PDFDocument, StandardFonts, rgb} from 'pdf-lib';

import {ScreenContainer} from '../../components/ScreenContainer';
import {getCategoryExpenseTotals, getCombinedTransactions, getDashboardTotals, getYearlySummary} from '../../db/repository';
import {formatCurrency} from '../../utils/format';
import {useAppStore} from '../../store/useAppStore';
import {formatNepaliMonthLabel} from '../../utils/nepaliMonths';

export function ReportsScreen() {
  const currency = useAppStore(state => state.currency);
  const [month, setMonth] = React.useState(new Date().toISOString().slice(0, 7));
  const [year, setYear] = React.useState(`${new Date().getFullYear()}`);
  const [income, setIncome] = React.useState(0);
  const [expense, setExpense] = React.useState(0);
  const [categoryTotals, setCategoryTotals] = React.useState<Array<{category: string; total: number}>>([]);
  const [yearly, setYearly] = React.useState<Array<{month: string; income: number; expense: number}>>([]);

  const load = React.useCallback(async () => {
    const [totals, categories, yearlyData] = await Promise.all([
      getDashboardTotals(month),
      getCategoryExpenseTotals(month),
      getYearlySummary(year),
    ]);
    setIncome(totals.income);
    setExpense(totals.expense);
    setCategoryTotals(categories);
    setYearly(yearlyData);
  }, [month, year]);

  React.useEffect(() => {
    load().catch(() => undefined);
  }, [load]);

  const exportExcel = async () => {
    const transactions = await getCombinedTransactions({month});
    const data = transactions.map(item => ({
      Date: item.date,
      Type: item.kind,
      Title: item.title,
      Amount: item.amount,
      Category: item.category,
      PaymentType: item.payment_type,
      Notes: item.notes ?? '',
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
    const file = XLSX.write(wb, {type: 'base64', bookType: 'xlsx'});
    const path = `${FileSystem.documentDirectory}daily-cashbook-${month}.xlsx`;
    await FileSystem.writeAsStringAsync(path, file, {encoding: FileSystem.EncodingType.Base64});
    await Sharing.shareAsync(path, {mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  };

  const exportPdf = async () => {
    const transactions = await getCombinedTransactions({month});
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    page.drawText(`Daily Cash Book Report (${formatNepaliMonthLabel(month)})`, {
      x: 50,
      y: 800,
      size: 18,
      font,
      color: rgb(0.1, 0.1, 0.1),
    });
    page.drawText(`Income: ${formatCurrency(income, currency)}   Expense: ${formatCurrency(expense, currency)}`, {
      x: 50,
      y: 775,
      size: 11,
      font,
    });
    let y = 750;
    transactions.slice(0, 30).forEach(item => {
      page.drawText(`${item.date} | ${item.kind} | ${item.title} | ${item.amount}`, {x: 50, y, size: 10, font});
      y -= 16;
    });
    const pdfBytes = await pdfDoc.saveAsBase64();
    const path = `${FileSystem.documentDirectory}daily-cashbook-${month}.pdf`;
    await FileSystem.writeAsStringAsync(path, pdfBytes, {encoding: FileSystem.EncodingType.Base64});
    await Sharing.shareAsync(path, {mimeType: 'application/pdf'});
  };

  const width = Dimensions.get('window').width - 32;
  const pieData = categoryTotals.length
    ? categoryTotals.map((item, idx) => ({
        name: item.category,
        amount: item.total,
        color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'][idx % 6],
        legendFontColor: '#111827',
        legendFontSize: 12,
      }))
    : [{name: 'No Data', amount: 1, color: '#9ca3af', legendFontColor: '#111827', legendFontSize: 12}];

  return (
    <ScreenContainer title="Reports & Analytics" subtitle="Monthly, yearly, and category insights">
      <TextInput mode="outlined" label="Month (YYYY-MM)" value={month} onChangeText={setMonth} />
      <TextInput mode="outlined" label="Year (YYYY)" value={year} onChangeText={setYear} />
      <Card>
        <Card.Content>
          <Button onPress={() => load()}>Refresh Analytics</Button>
          <View style={{height: 8}} />
          <Button mode="contained" onPress={() => exportExcel()}>
            Export Excel
          </Button>
          <View style={{height: 8}} />
          <Button mode="contained-tonal" onPress={() => exportPdf()}>
            Export PDF
          </Button>
          <Text style={{marginTop: 8}}>Selected Month: {formatNepaliMonthLabel(month)}</Text>
          <Text style={{marginTop: 12}}>Monthly Income vs Expense</Text>
          <BarChart
            data={{
              labels: ['Income', 'Expense'],
              datasets: [{data: [income, expense]}],
            }}
            width={width}
            height={220}
            yAxisLabel=""
            yAxisSuffix=""
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              decimalPlaces: 0,
              color: opacity => `rgba(37, 99, 235, ${opacity})`,
              labelColor: opacity => `rgba(17, 24, 39, ${opacity})`,
            }}
            style={{marginTop: 12, borderRadius: 12}}
          />
          <Text style={{marginTop: 12}}>Expense Category Split</Text>
          <PieChart
            data={pieData}
            width={width}
            height={220}
            chartConfig={{
              backgroundColor: '#ffffff',
              backgroundGradientFrom: '#ffffff',
              backgroundGradientTo: '#ffffff',
              color: opacity => `rgba(17, 24, 39, ${opacity})`,
            }}
            accessor="amount"
            backgroundColor="transparent"
            paddingLeft="16"
          />
          <Text style={{marginTop: 8, fontWeight: '700'}}>Yearly Summary</Text>
          {yearly.map(entry => (
            <Text key={entry.month}>
              {formatNepaliMonthLabel(entry.month)}: {formatCurrency(entry.income, currency)} /{' '}
              {formatCurrency(entry.expense, currency)}
            </Text>
          ))}
        </Card.Content>
      </Card>
    </ScreenContainer>
  );
}
