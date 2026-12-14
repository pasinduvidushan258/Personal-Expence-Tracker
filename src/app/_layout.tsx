import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { initDatabase } from '../db/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="expenses.db" onInit={initDatabase}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#f5f7fb' },
          headerShadowVisible: false,
          headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Expense Tracker' }} />
      </Stack>
    </SQLiteProvider>
  );
}