import {MD3DarkTheme, MD3LightTheme, type MD3Theme} from 'react-native-paper';

const palette = {
  income: '#22C55E',
  expense: '#EF4444',
  dashboard: '#2563EB',
};

export function getAppTheme(isDarkMode: boolean): MD3Theme {
  const base = isDarkMode ? MD3DarkTheme : MD3LightTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: palette.dashboard,
      secondary: palette.income,
      error: palette.expense,
    },
  };
}
