# Relatório de uso de IA — Aula 07

A ferramenta OMP (assistente de programação OMP, modelo identificado na sessão como openai-codex/gpt-6.3-astra) foi usada para interpretar o enunciado, comparar a base do professor, escrever e adaptar código TypeScript e preparar a verificação. A participação incluiu implementação, não apenas um rascunho. Foram usadas as orientações das skills ponytail e verification-planning e uma consulta ao agente architect sobre integração e riscos. O código de partida e os exemplos da disciplina são de [renanalencar/habit-tracker-expo](https://github.com/renanalencar/habit-tracker-expo).

## Análise crítica da solução gerada

Acerto alto no contrato de navegação depois de corrigir a proposta inicial: o agente sugeriu Galeria no menu, mas o enunciado exige Configurações. O detalhe é uma rota oculta do Drawer, evitando uma quarta opção. Os exemplos do professor usavam imports internos e um ID fixo. A implementação usa a API pública e transporta o ID do item selecionado, inclusive quando não é o primeiro.

Acerto parcial no fluxo nativo: registrar apenas o listener de toque perderia a abertura com o aplicativo encerrado. A solução consulta a última resposta e remove os listeners ao desmontar. Ainda é necessário observar a permissão, o banner, o horário de entrega e a abertura em aparelho real.

O grau de acerto é uma avaliação técnica da solução, não uma nota ou uma declaração de revisão pessoal do aluno. A validação nativa exige executar o roteiro do README em aparelho. Não há evidência para atribuir uma porcentagem de acerto ou afirmar que esse teste ocorreu.

## Modelo de declaração fornecido pela disciplina (não assinado)

Antes de entregar, conferir o nome e a versão no Catálogo de IA do CESAR, revisar o código e ajustar a finalidade ao uso efetivo acima. O texto abaixo é a transcrição do modelo, não uma afirmação de que houve somente rascunho ou curadoria pessoal.

> Declaro que utilizei a(s) ferramenta(s) de Inteligência Artificial [informar nome e versão da ferramenta, conforme constante no Catálogo de IA do CESAR] nesta atividade, com a finalidade de gerar um rascunho sobre [tema], sobre o qual realizei análise crítica (curadoria) das informações apresentadas. Não tratei dados pessoais no uso desta ferramenta. Revisei criticamente o conteúdo gerado, identificando seus acertos e eventuais imprecisões, e assumo a responsabilidade integral pela versão final apresentada.
