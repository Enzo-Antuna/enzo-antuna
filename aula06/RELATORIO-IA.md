# Relatório de uso de IA — Aula 06

A ferramenta OMP (assistente de programação OMP, modelo identificado na sessão como openai-codex/gpt-6.3-astra) foi usada para interpretar o enunciado, comparar a base do professor, escrever e adaptar código TypeScript e preparar a verificação. A participação incluiu implementação, não apenas um rascunho. Foram usadas as orientações das skills ponytail e verification-planning e uma consulta ao agente architect sobre integração e riscos. O código de partida e os exemplos da disciplina são de [renanalencar/habit-tracker-expo](https://github.com/renanalencar/habit-tracker-expo).

## Análise crítica da solução gerada

Acerto alto na estrutura: a lista existente foi reaproveitada em vez de manter o menu de demonstração que apontava para /foto-camera, rota inexistente. A proposta inicial do agente ainda mantinha Stack e contrariava o pedido individual. A solução utiliza quatro abas com histórico e retorno para a lista se não houver histórico. A base já tinha a função da câmera, mas faltava o botão que a chamava.

Acerto parcial a confirmar em dispositivo: distinguir o bloqueio de uma negativa depende de canAskAgain. Cancelar não deve apagar a imagem anterior; alguns seletores ignoram o limite nativo, por isso há uma segunda verificação no retorno. O recorte do iOS pode não respeitar 4:3. A escolha não grava a foto no hábito.

O grau de acerto é uma avaliação técnica da solução, não uma nota ou uma declaração de revisão pessoal do aluno. A validação nativa exige executar o roteiro do README em aparelho. Não há evidência para atribuir uma porcentagem de acerto ou afirmar que esse teste ocorreu.

## Modelo de declaração fornecido pela disciplina (não assinado)

Antes de entregar, conferir o nome e a versão no Catálogo de IA do CESAR, revisar o código e ajustar a finalidade ao uso efetivo acima. O texto abaixo é a transcrição do modelo, não uma afirmação de que houve somente rascunho ou curadoria pessoal.

> Declaro que utilizei a(s) ferramenta(s) de Inteligência Artificial [informar nome e versão da ferramenta, conforme constante no Catálogo de IA do CESAR] nesta atividade, com a finalidade de gerar um rascunho sobre [tema], sobre o qual realizei análise crítica (curadoria) das informações apresentadas. Não tratei dados pessoais no uso desta ferramenta. Revisei criticamente o conteúdo gerado, identificando seus acertos e eventuais imprecisões, e assumo a responsabilidade integral pela versão final apresentada.
