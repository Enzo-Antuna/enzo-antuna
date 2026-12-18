import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router/js-tabs';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#007AFF' }}>
      <Tabs.Screen name="index" options={{ title: 'Home',
        tabBarIcon: ({ color, size }) => <Feather name="home" size={size} style={{ color }} /> }} />
      <Tabs.Screen name="stats" options={{ title: 'Estatísticas',
        tabBarIcon: ({ color, size }) => <Feather name="bar-chart-2" size={size} style={{ color }} /> }} />
    </Tabs>
  );
}
