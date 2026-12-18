import { MaterialIcons } from '@expo/vector-icons';
import { Drawer } from 'expo-router/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReminders } from '../services/reminders';

export default function RootLayout() {
  useReminders();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Drawer backBehavior="history" screenOptions={{ drawerActiveTintColor: '#12746d' }}>
        <Drawer.Screen name="(tabs)" options={{ title: 'Home',
          drawerIcon: ({ color, size }) => <MaterialIcons name="home" style={{ color }} size={size} /> }} />
        <Drawer.Screen name="about" options={{ title: 'Sobre',
          drawerIcon: ({ color, size }) => <MaterialIcons name="info" style={{ color }} size={size} /> }} />
        <Drawer.Screen name="settings" options={{ title: 'Configurações',
          drawerIcon: ({ color, size }) => <MaterialIcons name="settings" style={{ color }} size={size} /> }} />
        <Drawer.Screen name="habit/[id]" options={{ title: 'Detalhe do hábito', drawerItemStyle: { display: 'none' } }} />
      </Drawer>
    </GestureHandlerRootView>
  );
}
