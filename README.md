# ADS025 • Habit Tracker

Três entregas independentes em ordem, todas no Expo SDK 58, a partir de [renanalencar/habit-tracker-expo](https://github.com/renanalencar/habit-tracker-expo). Use Node 24. Entre na pasta da aula, execute `npm ci --legacy-peer-deps` e `npx expo start --clear`.

1. [Aula 06](aula06/README.md): lista, abas, câmera e galeria. [Uso de IA](aula06/RELATORIO-IA.md).
2. [Aula 07](aula07/README.md): Drawer, abas, detalhes e lembretes locais. [Uso de IA](aula07/RELATORIO-IA.md).
3. [Aula 08](aula08/README.md): exercícios 4 e 5 e atividade aplicada final (prática 6). A aula 08 usa Stack para os detalhes e mantém Home e Estatísticas em abas, conforme o seu enunciado.
4. [Backend AWS](backend/README.md): API separada. O aplicativo funciona sem rede e não envia hábitos ao servidor, conforme o escopo da aula 08.

## CI/CD no GitHub Actions

A integração valida dependências, tipos e bundles em matriz. O backend tem testes, validação da infraestrutura, build SAM e deploy autorizado por OIDC com smoke test. O deploy não roda em pull requests. Configure as variáveis indicadas no README do backend no nível do repositório e restrinja o ambiente backend à main. O rollback de aplicação consiste em reverter o commit e passar novamente pelos gates; a tabela é retida.

**Mobile** em main gera o APK de demonstração em um pacote separado, com chave descartável. Uma nova demonstração pode exigir desinstalar a anterior, apagando os dados dela. Para o APK da prática via EAS, crie o projeto Expo enzo-habitos-08, defina EAS_PROJECT_ID localmente, configure a chave Android em aula08 com `eas credentials -p android` e registre EAS_PROJECT_ID em Variables e EXPO_TOKEN em Secrets no GitHub. Execute Mobile em main marcando eas. A compilação usa o perfil preview, aguarda o build e verifica a assinatura do arquivo baixado.

**Publicar APK verificado** recebe o ID da execução Mobile aprovada e uma tag anotada no mesmo SHA de main (vX.Y.Z para EAS, vX.Y.Z-demo.N para demonstração). Exige Backend verde nesse SHA. Baixa o artefato da execução indicada, verifica SHA-256 e publica sem recompilar. Não reutilize tags. Em caso de falha, mantenha a versão anterior disponível.
