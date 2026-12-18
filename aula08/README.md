# Práticas 4, 5 e 6

[Enunciado de hooks e Zustand](https://github.com/renanalencar/ads025-desenvolvimento-mobile/blob/feature/ads025_2026_2/aula-08-hooks-zustand/exercises.md). A prática 6 corresponde à atividade aplicada após o exercício 5. Com Node 24, execute npm ci e npx expo start --clear. Para Android local com o SDK instalado use npx expo run:android. O build do EAS está descrito no [README principal](../README.md).

- Adicione um hábito, alterne o checkbox e confira total, concluídos, pendentes e porcentagem em Estatísticas. Com lista vazia, a porcentagem é zero.
- Toque no título e conclua o hábito. Volte à Home e confira a marcação. Troque o tema e reinicie o app: tema e lista devem persistir no AsyncStorage.
- Nos detalhes, inicie o foco, pause, continue e pause novamente. Salve a sessão. O histórico em Estatísticas vem do SQLite. Excluir o hábito volta à lista e preserva a duração no histórico, sem o título. A contagem não é um relógio de segundo plano.
- O lembrete usa o identificador do hábito. Se ele já não existir ao tocar, o detalhe oferece retorno sem modificar dados. O SO pode atrasar a entrega.

A web exige suporte a WebAssembly, COOP same-origin e COEP require-corp para SQLite. Câmera e notificações devem ser verificadas no cliente nativo.
