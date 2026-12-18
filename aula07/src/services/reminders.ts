import { useEffect } from 'react';
import { Alert, Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';

const channelId = 'habits';
if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true,
    }),
  });
}

export function useReminders() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let lastId: string | undefined;
    function open(response: Notifications.NotificationResponse) {
      const { identifier, content } = response.notification.request;
      const id = content.data?.habitId;
      if (identifier === lastId || typeof id !== 'string' || !id) return;
      lastId = identifier;
      console.log('Notificação tocada');
      router.navigate({ pathname: '/habit/[id]', params: { id } });
      Notifications.clearLastNotificationResponse();
    }
    const received = Notifications.addNotificationReceivedListener(() => console.log('Notificação recebida'));
    const tapped = Notifications.addNotificationResponseReceivedListener(open);
    const initial = Notifications.getLastNotificationResponse();
    if (initial) open(initial);
    return () => {
      received.remove();
      tapped.remove();
    };
  }, []);
}

export async function schedule(habitId: string) {
  if (Platform.OS === 'web') return window.alert('Use o aplicativo Android ou iOS para agendar.');
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(channelId, {
        name: 'Hábitos', importance: Notifications.AndroidImportance.HIGH,
      });
    }
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Lembrete não agendado', 'Permita notificações nas configurações do aparelho.');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Hora do hábito', body: 'Toque para abrir os detalhes.', data: { habitId }, sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId },
    });
    Alert.alert('Lembrete agendado para daqui a aproximadamente 5 segundos.');
  } catch {
    Alert.alert('Não foi possível agendar o lembrete.');
  }
}
