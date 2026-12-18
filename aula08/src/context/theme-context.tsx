import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkTheme, DefaultTheme, ThemeProvider as NavigationTheme } from 'expo-router';
import { createContext, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { ActivityIndicator, Text } from 'react-native';
import { useHabitStore } from '../store/use-habit-store';

const key = '@habits:dark';
const ThemeContext = createContext<{ isDark: boolean; toggleTheme: () => void } | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [isDark, setDark] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    Promise.all([AsyncStorage.getItem(key), useHabitStore.persist.rehydrate()])
      .then(([value]) => {
        if (!active) return;
        if (!useHabitStore.persist.hasHydrated()) {
          setError('Não foi possível recuperar os hábitos. Reabra o app antes de editar.');
          return;
        }
        setDark(value === 'true');
      })
      .catch(() => { if (active) setError('Não foi possível abrir os dados locais.'); });
    return () => { active = false; };
  }, []);

  if (isDark === null) return error ? <Text>{error}</Text> : <ActivityIndicator />;
  function toggleTheme() {
    const next = !isDark;
    setDark(next);
    setError('');
    AsyncStorage.setItem(key, String(next)).catch(() => setError('Tema não salvo no aparelho.'));
  }
  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <NavigationTheme value={isDark ? DarkTheme : DefaultTheme}>
        {error && <Text style={{ color: '#cc5544' }}>{error}</Text>}
        {children}
      </NavigationTheme>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme requer ThemeProvider');
  return theme;
}
