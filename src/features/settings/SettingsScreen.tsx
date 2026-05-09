import React from 'react';
import {Alert, Text} from 'react-native';
import {Button, Card, Switch, TextInput} from 'react-native-paper';
import {ScreenContainer} from '../../components/ScreenContainer';
import {useAppStore} from '../../store/useAppStore';
import {resetAllData} from '../../db/repository';

export function SettingsScreen() {
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const currency = useAppStore(state => state.currency);
  const toggleDarkMode = useAppStore(state => state.toggleDarkMode);
  const setCurrency = useAppStore(state => state.setCurrency);

  return (
    <ScreenContainer title="Settings" subtitle="App preferences and backup options">
      <Card>
        <Card.Content>
          <Text>Dark mode</Text>
          <Switch value={isDarkMode} onValueChange={toggleDarkMode} />
          <TextInput mode="outlined" label="Currency" value={currency} onChangeText={setCurrency} style={{marginTop: 12}} />
          <Button style={{marginTop: 12}}>Backup / Restore</Button>
          <Button
            textColor="#dc2626"
            onPress={() =>
              Alert.alert('Reset data', 'This will permanently delete all entries.', [
                {text: 'Cancel', style: 'cancel'},
                {
                  text: 'Reset',
                  style: 'destructive',
                  onPress: () => {
                    resetAllData().catch(() => undefined);
                  },
                },
              ])
            }>
            Reset Data
          </Button>
        </Card.Content>
      </Card>
    </ScreenContainer>
  );
}
