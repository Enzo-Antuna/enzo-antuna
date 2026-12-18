import { Text } from 'react-native';
import { habits } from '../../data';

export default function Stats() {
  return <Text style={{ padding: 24, fontSize: 20 }}>Hábitos cadastrados: {habits.length}</Text>;
}
