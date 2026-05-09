import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Card} from 'react-native-paper';

type SummaryCardProps = {
  label: string;
  value: string;
};

export function SummaryCard({label, value}: SummaryCardProps) {
  return (
    <Card>
      <Card.Content style={styles.content}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.spacer} />
        <Text style={styles.value}>{value}</Text>
      </Card.Content>
    </Card>
  );
}

const styles = StyleSheet.create({
  content: {paddingVertical: 12},
  label: {fontSize: 16, fontWeight: '600'},
  spacer: {height: 4},
  value: {fontSize: 24, fontWeight: '700'},
});
