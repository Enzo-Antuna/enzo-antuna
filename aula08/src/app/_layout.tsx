import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useTheme } from '../context/theme-context';
import { useReminders } from '../services/reminders';

function Navigation() {
  const { isDark } = useTheme();
  useReminders();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ title: 'Hábitos' }} />
        <Stack.Screen name="habit/[id]" options={{ title: 'Detalhes' }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return <ThemeProvider><Navigation /></ThemeProvider>;
}
