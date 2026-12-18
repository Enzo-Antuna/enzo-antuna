import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type Habit = { id: string; title: string; done: boolean };
type HabitStore = {
  habits: Habit[];
  addHabit: (title: string) => void;
  toggleHabit: (id: string) => void;
  removeHabit: (id: string) => void;
};

export const useHabitStore = create<HabitStore>()(persist((set) => ({
  habits: [
    { id: '1', title: 'Beber 2L de água', done: false },
    { id: '2', title: 'Ler 15 páginas', done: true },
  ],
  addHabit: (value) => {
    const title = value.trim();
    if (!title) return;
    const habit = { id: Date.now().toString(), title, done: false };
    set(state => ({ habits: [habit, ...state.habits] }));
  },
  toggleHabit: id => set(state => ({
    habits: state.habits.map(item => item.id === id ? { ...item, done: !item.done } : item),
  })),
  removeHabit: id => set(state => ({ habits: state.habits.filter(item => item.id !== id) })),
}), {
  name: '@habits:store',
  storage: createJSONStorage(() => AsyncStorage),
  skipHydration: true,
}));
