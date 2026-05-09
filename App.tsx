import React, {useEffect} from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {PaperProvider} from 'react-native-paper';
import {NavigationContainer} from '@react-navigation/native';

import {initDatabase} from './src/db/database';
import {MainNavigator} from './src/navigation/MainNavigator';
import {useAppStore} from './src/store/useAppStore';
import {getAppTheme} from './src/theme/theme';

function App(): JSX.Element {
  const isDarkMode = useAppStore(state => state.isDarkMode);

  useEffect(() => {
    initDatabase().catch(() => undefined);
  }, []);

  const theme = getAppTheme(isDarkMode);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <PaperProvider theme={theme}>
          <NavigationContainer>
            <StatusBar
              barStyle={isDarkMode ? 'light-content' : 'dark-content'}
              backgroundColor={theme.colors.background}
            />
            <MainNavigator />
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
