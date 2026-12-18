import { Feather } from '@expo/vector-icons';
import { Link, useTheme } from 'expo-router';
import { useState } from 'react';
import { Button, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { useHabitStore } from '../../store/use-habit-store';

export default function Home() {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const habits = useHabitStore(s => s.habits);
  const addHabit = useHabitStore(s => s.addHabit);
  const toggleHabit = useHabitStore(s => s.toggleHabit);
  function add() {
    if (!text.trim()) return;
    addHabit(text);
    setText('');
  }
  return (
    <View style={{ flex: 1, padding: 18, gap: 18 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TextInput value={text} onChangeText={setText} onSubmitEditing={add} maxLength={120}
          placeholder="Novo hábito" accessibilityLabel="Novo hábito" placeholderTextColor={colors.text}
          style={{ flex: 1, padding: 12, fontSize: 16, color: colors.text, borderWidth: 1, borderColor: colors.border, borderRadius: 10 }} />
        <Button disabled={!text.trim()} onPress={add} color="#12746d" title="Adicionar" />
      </View>
      <FlatList data={habits} contentContainerStyle={{ gap: 10 }}
        ListEmptyComponent={<Text style={{ color: colors.text }}>Adicione seu primeiro hábito acima.</Text>}
        renderItem={({ item }) => (
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 12 }}>
            <Pressable accessibilityRole="checkbox" accessibilityLabel={item.title} accessibilityState={{ checked: item.done }}
              style={{ padding: 16 }} onPress={() => toggleHabit(item.id)}>
              <Feather name={item.done ? 'check-square' : 'square'} size={23} style={{ color: colors.primary }} />
            </Pressable>
            <Link href={{ pathname: '/habit/[id]', params: { id: item.id } }}
              style={{ flex: 1, paddingVertical: 18, paddingRight: 12, fontSize: 17, color: colors.text,
                textDecorationLine: item.done ? 'line-through' : 'none' }}>{item.title}</Link>
          </View>
        )} />
    </View>
  );
}
