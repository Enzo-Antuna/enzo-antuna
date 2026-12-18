# Habit Tracker • Aula 07

Base: [branch singular feature/aula_07_push_notification](https://github.com/renanalencar/habit-tracker-expo/tree/c749ae72cd837d497898cc977ead35efee86dbb9). Adaptação dos exemplos de exercicios para o SDK 58. Instale com Node 24 e npm ci --legacy-peer-deps. Inicie com npx expo start --clear. Para o fluxo nativo Android use npx expo run:android com SDK Android instalado.

Abra o menu pelo ícone ou gesto: Home, Sobre e Configurações. Em Home, alterne as abas e toque em Beber água para abrir /habit/5. Voltar deve mostrar a lista. Agende o segundo hábito e autorize as notificações. Após cinco segundos, verifique o banner em primeiro plano e “Notificação recebida” no console. Toque nele para abrir /habit/6. Repita com o app em segundo plano. Negar permissão deve impedir o agendamento e indicar o caminho para reativar. Trata-se de notificação local, não de push remoto. O navegador não substitui esse teste.
