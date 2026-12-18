import { useFocusEffect, useTheme as useNavigationTheme } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Switch, Text, View } from 'react-native';
import { useTheme } from '../../context/theme-context';
import { listFocusSessions, type FocusLog } from '../../services/focus-db';
import { useHabitStore } from '../../store/use-habit-store';

export default function StatsScreen() {
  const habits = useHabitStore(state => state.habits);
  const { isDark, toggleTheme } = useTheme();
  const { colors } = useNavigationTheme();
  const [logs, setLogs] = useState<FocusLog[] | null>([]);
  useFocusEffect(useCallback(() => {
    let active = true;
    listFocusSessions().then(rows => { if (active) setLogs(rows); })
      .catch(() => { if (active) setLogs(null); });
    return () => { active = false; };
  }, []));
  const total = habits.length;
  const done = habits.filter(h => h.done).length;
  const percent = total ? Math.round(100 * done / total) : 0;
  const label = { color: colors.text, fontSize: 17 };
  const titles = new Map(habits.map(h => [h.id, h.title]));
  return (
    <FlatList data={logs ?? undefined} keyExtractor={item => String(item.id)} contentContainerStyle={{ padding: 20, gap: 12 }}
      ListHeaderComponent={<View style={{ gap: 12 }}>
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: 28 }}>{percent}% de conclusão</Text>
        <Text style={label}>Total: {total}</Text>
        <Text style={label}>Concluídos: {done}</Text>
        <Text style={label}>Pendentes: {total - done}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={label}>Tema escuro</Text>
          <Switch accessibilityLabel="Tema escuro" value={isDark} onValueChange={toggleTheme} />
        </View>
        <Text style={{ ...label, fontWeight: '700' }}>Histórico de foco</Text>
      </View>}
      ListEmptyComponent={<Text style={label}>{logs ? 'Nenhuma sessão salva.' : 'Histórico indisponível.'}</Text>}
      renderItem={({ item }) => <Text style={label}>{titles.get(item.habitId) ?? 'Hábito excluído'} · {item.seconds} s</Text>} />
  );
}
