import { router, useLocalSearchParams, useTheme } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, ScrollView, Text, View } from 'react-native';
import { saveFocusSession } from '../../services/focus-db';
import { schedule } from '../../services/reminders';
import { useHabitStore } from '../../store/use-habit-store';

function FocusTimer({ habitId }: { habitId: string }) {
  const { colors } = useTheme();
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds(value => value + 1), 1000);
    return () => clearInterval(timer);
  }, [running]);

  async function save() {
    setSaving(true);
    try {
      await saveFocusSession(habitId, seconds);
      setSeconds(0);
      setMessage('Sessão salva em Estatísticas.');
    } catch {
      setMessage('Não foi possível salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  }
  return (
    <View style={{ gap: 12, padding: 18, borderRadius: 12, backgroundColor: colors.card }}>
      <Text style={{ color: colors.text, fontSize: 24 }}>Foco: {seconds} s</Text>
      <Button title={running ? 'Pausar' : 'Iniciar foco'} disabled={saving}
        onPress={() => { setMessage(''); setRunning(value => !value); }} />
      <Button title="Salvar sessão" disabled={saving || running || !seconds} onPress={save} />
      {message && <Text style={{ color: colors.text }}>{message}</Text>}
    </View>
  );
}

function back() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const habit = useHabitStore(s => s.habits.find(h => h.id === id));
  const toggle = useHabitStore(s => s.toggleHabit);
  const remove = useHabitStore(s => s.removeHabit);
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <Text style={{ fontSize: 24, color: colors.text }}>{habit?.title ?? 'Hábito não encontrado'}</Text>
      {habit && <>
        <Button title={habit.done ? 'Marcar como pendente' : 'Concluir hábito'} onPress={() => toggle(id)} />
        <FocusTimer key={id} habitId={id} />
        <Button title="Agendar em 5 segundos" onPress={() => schedule(id)} />
        <Button title="Excluir hábito" color="#b32339" onPress={() => { remove(id); back(); }} />
      </>}
      <Button title="Voltar" onPress={back} />
    </ScrollView>
  );
}
