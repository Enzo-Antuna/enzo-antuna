import { Tabs } from 'expo-router/js-tabs';

export default function LayoutRaiz() {
  return (
    <Tabs backBehavior="history" screenOptions={{
      headerTintColor: '#b54009', tabBarActiveTintColor: '#b54009',
      tabBarIcon: () => null, tabBarIconStyle: { display: 'none' },
      tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
    }}>
      <Tabs.Screen name="index" options={{ title: 'Meus hábitos', tabBarLabel: 'Hábitos' }} />
      <Tabs.Screen name="registrar-foto" options={{ title: 'Foto do hábito', tabBarLabel: 'Foto' }} />
      <Tabs.Screen name="galeria" options={{ title: 'Galeria do hábito', tabBarLabel: 'Galeria' }} />
      <Tabs.Screen name="sobre" options={{ title: 'Sobre o app', tabBarLabel: 'Sobre' }} />
    </Tabs>
  );
}
