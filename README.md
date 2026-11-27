# SpeakUp Idiomas 🇬🇧

Aplicativo acadêmico que incentiva a prática de inglês com notificações locais no Android. A tela permite consultar e solicitar a permissão, praticar agora, agendar lembretes de 5, 10 ou 15 segundos e cancelar os lembretes pendentes. O cancelamento é o desafio extra provisório.

Tecnologias usadas incluem React, Vite, JavaScript, CSS, Capacitor, Local Notifications, Git e GitHub.

## Navegador

Use Node.js 22 ou superior. Na pasta do projeto, execute:

```bash
npm ci
npm run dev
```

Abra o endereço informado pelo Vite. A tela informa que as notificações nativas são testadas no Android.

## APK pelo GitHub Actions

Depois de publicar o projeto no GitHub, cada push para a branch `main` executa o workflow **Gerar APK Android**. Você também pode iniciá-lo pela aba **Actions**, em **Gerar APK Android → Run workflow**.

1. Abra a execução concluída na aba **Actions**.
2. Na seção **Artifacts**, baixe **speakup-idiomas-debug**.
3. Extraia o ZIP e abra `app-debug.apk` no aparelho Android para instalar. Se solicitado, permita a instalação de apps pela origem usada para abrir o APK.

O APK é assinado com uma chave de depuração e serve para os testes da atividade.

## Teste das notificações

1. Em um aparelho com Android 13 ou superior, toque em **Ativar notificações** e confira os estados ao conceder e negar a permissão. Para reativá-la depois de uma negativa, use as configurações do Android.
2. Com a permissão concedida, toque em **Praticar agora** e confira a notificação na bandeja.
3. Selecione um intervalo, toque em **Agendar lembrete** e minimize o aplicativo ou feche-o normalmente. O Android gerencia a entrega e pode atrasá-la, especialmente em economia de bateria. Forçar a parada do aplicativo pode impedir a entrega.
4. Agende novamente e toque em **Cancelar lembretes** antes da entrega. Confira a mensagem de confirmação e a ausência do lembrete na bandeja quando o Android o entregaria.

O manifesto declara `POST_NOTIFICATIONS`. O app usa alarmes inexatos para dispensar a permissão de alarmes exatos. Consulte a [documentação do Capacitor Local Notifications](https://capacitorjs.com/docs/apis/local-notifications).

## Publicação no GitHub

Crie manualmente um repositório vazio chamado **speakup-idiomas** no site do GitHub. Substitua `URL_DO_REPOSITORIO` pela URL exibida pelo GitHub:

```bash
git remote add origin URL_DO_REPOSITORIO
git push -u origin main
```
