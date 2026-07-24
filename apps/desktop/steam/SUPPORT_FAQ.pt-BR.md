> **Também no app:** Início + Estúdio **Ajustes → Suporte** (recolhido por padrão — expanda **Mostrar respostas**). Mesmas respostas curtas.
>
> Link profundo no app web/desktop: abra Início com `#support` para expandir o FAQ no app.

# Signal Foundry — FAQ de suporte (Steam)

## O progresso sumiu
O progresso é **local-first** (neste aparelho). Ainda não há save na nuvem.

1. **Início → Backup e recuperação → Baixar backup local…** (ou ajustes do Studio)
2. Inclui missões, campanha, conquistas, tempo de jogo, exame e preferências do Deck
3. Na máquina nova: Ajustes → **Restaurar backup local…**
4. Desktop: não apague o userData do app entre sessões se quiser manter o progresso

## Travou / trava/softlock no meio do lab
1. Olhe o **Dispositivo Vivo** primeiro — tecido apagado costuma ser sim desligada ou fios faltando.
2. No Studio: toast de ajuda → **Recomeçar certificação neste dispositivo** (confirma)
3. Ou Início → recuperação de trava/softlock → **Zerar progresso de certificação**
4. Circuitos salvos no projeto **não** são apagados por esse reset
5. Backup antes se estiver em dúvida


## Dispositivo Vivo / demanda / Make Chip
- O **Dispositivo Vivo** (canto do estúdio) amostra LEDs/Pixels/Outputs da placa.
- O **seletor de demanda** é pressão opcional do display. Soquetes vazios podem parecer famintos — convite a colocar mais lâmpadas, redesenhar ou Make Chip quando quiser largura (não é timer de falha / FOMO).
- **Make Chip** sela uma seleção que funciona num chip reutilizável e **arma o carimbo** para o próximo clique na placa.
- Inventário de chips (canto quando houver selos): clique num chip para armar o carimbo.
- Muros de hierarquia depois convidam a selar/carimbar largura — crescimento de fábrica no seu ritmo, não beco sem saída.


## Crash / tela branca
1. Reinicie o app; na Início pode aparecer banner da última falha
2. Desktop grava crashes em `{userData}/crashes/crashes.jsonl`
3. Analytics (se aberto) lista o ring-buffer local — sem telemetria obrigatória na nuvem
4. **Tentar de novo** no boundary da rota; **Ir para o Início** se a lab não voltar

## Conquistas / Steam
- Com `appid: 0` as conquistas ficam **só locais** até o AppID Steamworks real
- Não invente AppID; veja `SETUP_APPID.md` no depot
- Quando o AppID estiver vivo, o mapa de achievements sobe para a Steam

## Áudio / performance no Deck
- Mudo e modo performance têm defaults seguros no Deck
- Escala de UI e reduzir movimento estão em Ajustes
- Controles: veja a dica de controle na primeira execução

## Exame / rascunho
- Exame é badge de prontidão — **não** trava o path
- Limpar rascunho de exame não apaga labs salvos (documentado no FAQ de trava/softlock)

## Idioma
- EN e **pt-BR** no produto; este arquivo é o FAQ em português do depot
- Versão em inglês: `SUPPORT_FAQ.md`

## Ainda precisa de ajuda
Inclua: plataforma (Deck/desktop/web), idioma, o que tentou, e se possível o trecho de `crashes.jsonl` (sem dados pessoais).


## Steam Deck / controle

### Controles estranhos ou drift move a área de desenho
Abra **Ajustes → Teclado / controle**, confira os glifos do Deck e recaliibre no Steam Input se precisar. Reduza a escala da UI se os alvos estiverem apertados. Motion pode ser reduzido em **Reduzir movimento**.

### Não consigo clicar botões pequenos com o trackpad
Ative **escala de UI do Deck** (alvos maiores) em Configurações. Ações principais do lab também têm atalhos de controle listados no overlay de pause.

## Progresso e travas/softlocks

### Meu progresso do lab sumiu após uma atualização
O progresso é local-first. Use **Início → Backup** para exportar antes de updates grandes. Se uma cápsula travar, **Ajustes → Recuperação de softlock** reseta o lab ativo sem apagar a campanha inteira (o diálogo explica o escopo).

### Rascunho de exame não limpa / fiquei preso num form
Na tela do exame use **Tentar de novo** ou limpe o rascunho pela recuperação de trava/softlock. Exames são badges de prontidão — não softlockam o caminho de lab.

## Performance e crashes

### O estúdio fica lento depois de uma sessão longa
Ligue **modo Perf**, esconda andares sem uso e limpe stacks enormes de comentários. Envie um crash report em Analytics se o app reiniciar; filas offline descarregam quando o Steam voltar.

### Onde ficam os logs de crash?
Builds desktop gravam `{userData}/crashes/crashes.jsonl`. A página Analytics mostra entradas recentes sem upload, a menos que você opte depois.

## Idioma

### Como mudar para português?
Ajustes → Idioma → **pt-BR**. Chrome da UI, toasts do coach, quizzes e este FAQ têm cobertura pt-BR; reporte qualquer string só em inglês.


## Loop MIT (como o produto ensina)
1. **Coloque** peças (E/S primeiro) → **Ligue** pino a pino  
2. **Preveja primeiro** — trave Y da primeira linha quando o Teste bloquear  
3. **Teste a estrutura** — chips de falha mostram quais saídas quebraram  
4. **Explique** em trilhas de esqueleto/estáticas (palavras, não só netlist)  
5. **Orçamento / hierarquia** — correto e barato no Dispositivo Vivo; Make Chip / carimbo quando quiser largura (demanda opcional, sem FOMO)  

O glossário é consulta — não substitui prever uma linha.


## Hierarquia / muro de portas planas
- Jobs de hierarquia pedem **chips selados** (inventário e/ou módulos na placa) — abstração MIT, não timer de raiva.
- Fluxo: selecione uma fatia que funciona no Dispositivo Vivo → **Make Chip** → **carimbe** quando quiser largura → **Fio** nas portas até as lâmpadas acenderem.
- O **seletor de demanda** opcional pode parecer faminto; é convite a escalar, sem FOMO.
- FAQ no app → hierarquia / fábrica para o mesmo loop.

## Softlock / placa vazia
1. Olhe o **Dispositivo Vivo** — tecido escuro costuma ser sim desligada ou fios faltando.
2. Esc → pausa → Continuar
3. Placa vazia em missão com semente: **restaurar placa inicial** (toast de trava) ou **coach** da missão (textbook/CODE)
4. Ainda preso? Início → **Recomeçar certificação** (ou Estúdio **?** → saída da trava/softlock)
   - Limpa missão/campanha/exame neste aparelho
   - Retoma a **batida MIT** certa — não é atalho de habilidade
   - Exporte um backup antes


## MONTAR / RODAR / EXPLICAR
- **MONTAR** — montar fios do eixo / esqueleto vivo  
- **RODAR** — programa do Lab central (não “você inventou uma CPU”)  
- **EXPLICAR** — notas Missão / cert estática  

Os chips de trilha usam esses verbos. Escolha de caminho após a cert é profundidade, não trava permanente.

## Exame / prontidão

Falha é mapa: reconstrua domínios fracos nos labs do Dispositivo Vivo. Recuperação espaçada espera de propósito (espaçamento MIT), não é FOMO.

## Assistente de IA

IA é opcional e fica desligada em hardline/exame. Só ferramentas tipadas em proposta sandbox; Aceite/Rejeite antes de aplicar no Dispositivo Vivo. Prefira Prever → Testar → Por quê?.

## Importação Logisim

Compartilhar → Importar Logisim (.circ/.xml). Parse sandbox; objetos classificados Exato/Equivalente/Aproximado/Opaco/Sem suporte. Teste no Dispositivo Vivo. Exportação é melhor esforço.

