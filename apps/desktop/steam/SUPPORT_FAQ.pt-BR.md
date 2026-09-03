> **Também no app:** Início + Studio **Ajustes → Suporte** (recolhido por padrão — expanda **Mostrar respostas**). As mesmas respostas práticas estão disponíveis ali.
>
> Link profundo no app web/desktop: abra Início com `#support` para expandir o FAQ no app.

# Signal Foundry — FAQ de suporte (Steam)

## Como Play, Studio e Classroom se encaixam?

As três experiências usam o mesmo projeto e a mesma verdade do simulador:

- **Play** é a fábrica aberta. Monte uma placa, rode uma carga, aumente a Demanda opcional e escale uma fatia que funciona com Make Chip quando quiser.
- **Studio** é a bancada de projeto e depuração. Faça uma previsão antes de Testar, inspecione sinais, abra o interior dos chips e organize seus projetos.
- **Classroom** é o caminho guiado. Faça uma tarefa, use o feedback para melhorar o mesmo projeto e envie quando o circuito estiver pronto.

## O progresso sumiu

O progresso é **local-first** (neste dispositivo e perfil do navegador). Ainda não há save na nuvem.

1. **Início → Backup e recuperação → Baixar backup local…** (ou use os ajustes do Studio).
2. Leve o backup JSON para a máquina nova.
3. Abra Ajustes → **Restaurar backup local…**.
4. No desktop, não apague o diretório `userData` do app entre sessões.

Projetos e progresso local ficam no dispositivo até serem exportados ou removidos. Exporte um backup antes de trocar de máquina ou navegador.

## A placa está vazia ou travada

1. Confira se a simulação está rodando e se os fios estão conectados; um Dispositivo Vivo escuro geralmente indica simulação desligada ou uma conexão faltando.
2. Pressione Esc → pausa → Continuar.
3. Em uma missão do Classroom com semente, escolha **Restaurar semente** ou abra o coach da missão.
4. Se a placa ainda não recuperar, use **Recuperação de softlock** nos Ajustes do Início ou do Studio. Faça um backup antes; o diálogo explica o escopo e mantém os projetos salvos.

## Um teste de estrutura não passa

Faça uma previsão, execute o teste e examine a primeira linha divergente. Use **Por quê** para rastrear o sinal, corrija o circuito e teste novamente. No Classroom, use o feedback para reconstruir o ponto fraco indicado antes de enviar a tarefa de novo.

## Ferramentas da fábrica e chips reutilizáveis

O Dispositivo Vivo mostra as lâmpadas, sinais e saídas reais da placa. Demanda é pressão opcional, não um timer. Selecione uma região testada, escolha **Make Chip** e coloque instâncias onde precisar. Abra o interior do chip para inspecionar ou editar a origem; Testar continua sendo a fonte de verdade.

## Controles no Steam Deck

- Ative **conforto no Deck** ou **layout do Deck** nos Ajustes para ter alvos maiores.
- Mapeie Testar, Desfazer e Pausar no Steam Input; o overlay de pausa mostra o mapa atual.
- Reduza a escala da UI se os controles estiverem apertados e ative **Reduzir movimento** para mais conforto.

## Crash e recuperação

O Electron grava relatórios de crash do desktop em:

`{userData}/crashes/crashes.jsonl`

- macOS típico: `~/Library/Application Support/Signal Foundry/crashes/crashes.jsonl`
- Windows típico: `%APPDATA%/Signal Foundry/crashes/crashes.jsonl`

Ao relatar um bug, anexe as últimas ~50 linhas depois de remover dados pessoais. Builds web mantêm um pequeno ring buffer local em `localStorage`, na chave `circuit-studio.crashes.v1`.

## Conquistas

As conquistas são registradas localmente a partir do seu trabalho. A sincronização com a Steam precisa de um AppID ativo e de um depot parceiro; o mapeamento de desenvolvimento usa `appid: 0` até isso estar disponível. Conquistas não restringem projetos nem prática.

## Este projeto tem vínculo com o MIT?

Não. Signal Foundry é um projeto independente que usa ideias públicas de design digital. Não é software, material de curso, problem sets nem endosso do MIT.

## Como mudo o idioma?

Abra Ajustes → Idioma → **Português (Brasil)**. Seus projetos e o progresso local não mudam.

## A performance está lenta

Ligue o **modo Perf**, esconda andares sem uso e limpe stacks muito grandes de comentários. Se o app reiniciar, salve um relatório de crash antes de reabrir o projeto; filas offline permanecem locais até a conexão voltar.

## Posso compartilhar projetos ou usar a nuvem?

Exportações PNG, SVG e Git saem deste dispositivo. Ainda **não existe Steam Cloud silencioso** até o suporte à nuvem estar conectado. Prefira **Baixar backup local** antes de trocar de PC e compartilhe o projeto exportado ou o backup de forma intencional.

## Posso usar assistência de IA?

Sim, quando a experiência atual permitir. A IA propõe mudanças isoladas; revise-as e faça Prever e Testar antes de aceitar qualquer coisa. Rejeitar uma proposta mantém o projeto inalterado.

## Posso importar um circuito do Logisim?

Sim. Use Compartilhar → **Importar Logisim** com um arquivo `.circ` ou `.xml`. O parser seguro informa cada objeto como Exato, Equivalente, Aproximado, Opaco ou Sem suporte. Revise o relatório e teste o circuito importado antes de editar; é uma camada de compatibilidade classificada, não uma promessa de paridade total com o Logisim-evolution, e dados sem suporte não são descartados em silêncio.

## Ainda precisa de ajuda?

Inclua a plataforma (Deck, desktop ou web), build, idioma, o que tentou e o menor projeto ou reprodução que mostre o problema. Se o app travou, inclua as linhas relevantes de `crashes.jsonl` depois de remover dados pessoais.

Veja [`SUPPORT_FAQ.md`](./SUPPORT_FAQ.md) para o FAQ em inglês.
