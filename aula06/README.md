# Habit Tracker • Aula 06

Base: [renanalencar/habit-tracker-expo, 0d8d1c2](https://github.com/renanalencar/habit-tracker-expo/tree/0d8d1c2db96d05a3572646af0409f4d869f316e2). O aplicativo mantém a lista da aula 4, com busca, cadastro e agrupamento. A atividade individual substitui a pilha por quatro abas do Expo Router (SDK 58).

Com Node 24, execute nesta pasta: `npm ci --legacy-peer-deps` e `npx expo start --clear`. Abra em aparelho com cliente compatível. Para conferir: `npx tsc --noEmit`, `npx expo install --check` e `npx expo-doctor`.

- Em **Hábitos** (`/`), use o botão de registro (router.push) ou os links de galeria e sobre (Link).
- Em **Foto** (`/registrar-foto`), tente concluir sem foto. Negue a câmera uma vez e depois bloqueie: as orientações devem mudar e a galeria deve continuar acessível. Escolha uma imagem, cancele uma nova escolha e confira a prévia anterior. O recorte 4:3 depende do sistema; no iOS pode ser quadrado.
- Em **Galeria** (`/galeria`), confira a lista vazia, quatro fotos, o limite de seis e o cancelamento. A última miniatura não ocupa a linha inteira.
- **Sobre** (`/sobre`) informa a limitação: as imagens dessas rotas ficam em memória e não voltam para a lista nem são enviadas a servidor. Concluir retorna à tela anterior. A prévia não é um comprovante persistido.
