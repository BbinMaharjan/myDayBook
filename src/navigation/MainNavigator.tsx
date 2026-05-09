import React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createStackNavigator} from '@react-navigation/stack';
import {MaterialCommunityIcons as Icon} from '@expo/vector-icons';

import {DashboardScreen} from '../features/dashboard/DashboardScreen';
import {IncomeScreen} from '../features/income/IncomeScreen';
import {ExpenseScreen} from '../features/expense/ExpenseScreen';
import {TransactionsScreen} from '../features/transactions/TransactionsScreen';
import {ReportsScreen} from '../features/reports/ReportsScreen';
import {SettingsScreen} from '../features/settings/SettingsScreen';
import {MonthlySummaryScreen} from '../features/monthly/MonthlySummaryScreen';

export type RootStackParamList = {
  HomeTabs: undefined;
};

export type HomeTabParamList = {
  Dashboard: undefined;
  Income: undefined;
  Expense: undefined;
  Transactions: undefined;
  Monthly: undefined;
  Reports: undefined;
  Settings: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<HomeTabParamList>();

function HomeTabs() {
  return (
    <Tab.Navigator screenOptions={{headerShown: false}}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="view-dashboard" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Income"
        component={IncomeScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="cash-plus" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Expense"
        component={ExpenseScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="cash-minus" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="script-text-outline" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Monthly"
        component={MonthlySummaryScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="calendar-month" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="chart-line" color={color} size={size} />}}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{tabBarIcon: ({color, size}) => <Icon name="cog" color={color} size={size} />}}
      />
    </Tab.Navigator>
  );
}

export function MainNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="HomeTabs" component={HomeTabs} options={{headerShown: false}} />
    </Stack.Navigator>
  );
}
