// GALERIA → PEDIR: não precisa  LER: launchImageLibraryAsync()  PARAR: — (leitura pontual)
// CÂMERA  → PEDIR: requestCameraPermissionsAsync()  LER: launchCameraAsync()  PARAR: — (leitura pontual)
//
// Atividade 1 — Registrar Foto do Hábito (Galeria + Câmera)
// Onde: src/app/registrar-foto.tsx

import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

type Falha = 'camera-negada' | 'camera-bloqueada';

const MENSAGENS: Record<Falha, string> = {
  'camera-negada':
    'Precisamos da câmera para registrar a foto do seu hábito. Toque em "Tirar foto" novamente para autorizar — ou escolha uma foto da galeria.',
  'camera-bloqueada':
    'A câmera está bloqueada para este app. Para liberar, abra Ajustes/Configurações → Habit Tracker → Câmera. Enquanto isso, você pode escolher uma foto da galeria.',
};

const OPCOES: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  allowsEditing: true,
  aspect: [4, 3],
  quality: 0.7,
};

export default function TelaRegistrarFoto() {
  const router = useRouter();
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [falha, setFalha] = useState<Falha | null>(null);

  async function escolherFoto(origem: 'camera' | 'galeria') {
    setFalha(null);
    try {
      if (origem === 'camera') {
        const permissao = await ImagePicker.requestCameraPermissionsAsync();
        if (!permissao.granted) {
          setFalha(permissao.canAskAgain ? 'camera-negada' : 'camera-bloqueada');
          return;
        }
      }
      const resultado = origem === 'camera'
        ? await ImagePicker.launchCameraAsync(OPCOES)
        : await ImagePicker.launchImageLibraryAsync(OPCOES);
      if (!resultado.canceled) setFotoUri(resultado.assets[0].uri);
    } catch {
      Alert.alert('Não foi possível obter a imagem. Tente novamente ou use outra opção.');
    }
  }

  return (
    <ScrollView contentContainerStyle={estilos.tela}>
      {fotoUri ? (
        <Image
          source={{ uri: fotoUri }}
          style={estilos.previa}
          contentFit="cover"
          transition={300}
        />
      ) : (
        <View style={[estilos.previa, estilos.semFoto]}>
          <Text>Nenhuma foto ainda</Text>
        </View>
      )}

      <Pressable onPress={() => escolherFoto('camera')} style={estilos.botao}>
        <Text style={estilos.textoBotao}>Tirar foto</Text>
      </Pressable>
      <Pressable onPress={() => escolherFoto('galeria')} style={estilos.botaoSecundario}>
        <Text style={estilos.textoBotaoSecundario}>Escolher da galeria</Text>
      </Pressable>

      {falha && <Text style={estilos.erro}>{MENSAGENS[falha]}</Text>}

      <Pressable
        onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
        disabled={!fotoUri}
        style={[estilos.botao, !fotoUri && estilos.desligado]}
      >
        <Text style={estilos.textoBotao}>Concluir</Text>
      </Pressable>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { padding: 24, gap: 16 },
  previa: { width: '100%', aspectRatio: 4 / 3, borderRadius: 12 },
  semFoto: { backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  botao: { backgroundColor: '#f26522', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  botaoSecundario: { backgroundColor: '#666', paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  desligado: { opacity: 0.4 },
  textoBotao: { color: '#fff', fontWeight: '700', fontSize: 16 },
  textoBotaoSecundario: { color: '#fff', fontWeight: '700', fontSize: 16, textAlign: 'center' },
  erro: { color: '#c00', textAlign: 'center' },
});
