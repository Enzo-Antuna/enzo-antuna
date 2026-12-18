import { useState } from 'react';
import { Button, FlatList, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MiniaturaFoto } from '../components/miniatura-foto';

const limite = 6;

export default function TelaGaleria() {
  const [fotos, setFotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [erro, setErro] = useState('');

  async function escolherVarias() {
    try {
      // O recorte nativo edita uma imagem por vez, não uma seleção em lote.
      const resultado = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: limite, quality: 0.7,
      });
      if (resultado.canceled) return;
      if (resultado.assets.length > limite) {
        setErro('Selecione no máximo seis fotos.');
        return;
      }
      setErro('');
      setFotos(resultado.assets);
    } catch {
      setErro('Não foi possível abrir a galeria. Tente novamente.');
    }
  }

  return (
    <View style={estilos.tela}>
      <Button color="#b54009" onPress={escolherVarias} title="Escolher até 6 fotos" />
      {erro && <Text accessibilityRole="alert">{erro}</Text>}
      <FlatList
        data={fotos}
        keyExtractor={(foto) => foto.uri}
        renderItem={({ item }) => <MiniaturaFoto item={item} />}
        numColumns={3}
        columnWrapperStyle={estilos.grade}
        contentContainerStyle={estilos.grade}
        ListEmptyComponent={<Text>Nenhuma foto escolhida ainda.</Text>}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, padding: 20, gap: 16 },
  grade: { gap: 8 },
});
