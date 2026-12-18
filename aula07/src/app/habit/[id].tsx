import { router, useLocalSearchParams } from 'expo-router';
import { Button, Text, View } from 'react-native';
import { habits } from '../../data';
import { schedule } from '../../services/reminders';

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = habits.find(item => item.id === id);
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: '600' }}>{habit?.title ?? 'Hábito não encontrado'}</Text>
      {habit && <Text>Hábito ID: {habit.id}</Text>}
      {habit && <Button title="Agendar em 5 segundos" onPress={() => schedule(habit.id)} />}
      <Button title="Voltar" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />
    </View>
  );
}
