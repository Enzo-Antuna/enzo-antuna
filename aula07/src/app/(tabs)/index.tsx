import { Link } from 'expo-router';
import { Button, FlatList, Text, View } from 'react-native';
import { habits } from '../../data';
import { schedule } from '../../services/reminders';

export default function Home() {
  return (
    <FlatList data={habits} contentContainerStyle={{ padding: 20, gap: 12 }}
      ListHeaderComponent={<Text style={{ fontSize: 26, fontWeight: '700' }}>Meus hábitos</Text>}
      renderItem={({ item }) => (
        <View style={{ padding: 18, gap: 14, borderRadius: 14, backgroundColor: 'white' }}>
          <Link style={{ fontSize: 19, fontWeight: '600' }} href={{ pathname: '/habit/[id]', params: { id: item.id } }}>
            {item.title}
          </Link>
          <Button color="#12746d" title="Agendar em 5 segundos" onPress={() => schedule(item.id)} />
        </View>
      )} />
  );
}
