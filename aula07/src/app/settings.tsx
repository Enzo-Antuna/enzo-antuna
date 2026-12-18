import { Button, Linking, Platform, Text, View } from 'react-native';

export default function Settings() {
  return (
    <View style={{ padding: 24, gap: 16 }}>
      <Text>Gerencie a permissão dos lembretes nas configurações do aparelho.</Text>
      {Platform.OS !== 'web' && <Button title="Abrir configurações" onPress={() => Linking.openSettings()} />}
    </View>
  );
}
