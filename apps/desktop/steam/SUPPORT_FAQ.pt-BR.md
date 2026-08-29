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

## Profundidade MIT de especialidade (eletivas)

### Isto é software oficial do MIT no Dispositivo Vivo?

Lei: tópicos públicos estilo 6.1910 em placas originais — sem afiliação MIT. Não. Não são problem sets do MIT. O Signal Foundry alinha com tópicos públicos estilo 6.1910 nos labs do Dispositivo Vivo — leis combinacionais (De Morgan, coberturas Karnaugh/mintermo), átomos CMOS, hazards/glitches static-1 e dinâmicos, margens de ruído (Vih/Vil) e fanout, drive pull-up/open-drain/tri-state, códigos Gray para interfaces async, sincronizadores de dois flops contra metastab, timing sequencial (setup/hold, contaminação, clk-to-q), FSMs Mealy vs Moore, segurança one-hot, hierarquia/Make Chip, hazards de pipeline precificados em CPI, preditores de desvio como profundidade de hazard de controle, e honestidade Prever → Testar — não uma cópia de problem sets do MIT nem placas originais. Mapas de falha nomeiam domínios para re-lab; quizzes de transferência checam profundidade depois. Escape de softlock e FAQ de Suporte ficam disponíveis. Quatro estados drive 0/1, X=briga, Z=silêncio.

### Exame reprovado no Dispositivo Vivo?

Lei: prontidão de exame é caminho de reconstrução, não muro de trava. É um selo de prontidão, não bloqueio duro — prontidão, não muro permanente. Closed-book / offline de propósito quando a placa pedir. Tente de novo, pratique domínios fracos, reconstrua labs nomeados do Dispositivo Vivo no mapa de falha, ou volte ao Início — labs do Dispositivo Vivo ficam abertos. O handoff de domínio fraco oferece um living primário mais eletivas de especialidade (static-1, hazard dinâmico, tri-state, open-drain, Mealy/Moore, branch-predict/preditor) quando essas leis batem com o erro. Cert de lab 17/17 libera caminhos de arquitetura; quizzes reservados (Held-out) ficam checagens de domínio offline, não crash. Prever atrasado e backup ainda valem. Prever → Testar estrutura ainda roda nas lâmpadas; mesas de esqueleto ficam profundidade oral de ferramenta fechada. FAQ de Suporte · factory para pressão opcional do Seletor de demanda; softlock se o tecido apagar.

### Trilha principal concluída — e agora no Dispositivo Vivo?

Lei: fim vazio é profundidade eletiva, não rolagem de créditos. Eixo de ensino concluído não é o fim — eletivas, arquitetura, jogo livre e carimbos Make Chip ficam abertos. Limpar o eixo abre a factory — não é muro de créditos. Física da Primeira luz ainda roda; escala opcional e Ofício lógico / Anel de três ficam honestos nas lâmpadas. Mesas de especialidade continuam profundidade válida de ferramenta fechada: barramentos tri-state/open-drain, margens noise/fanout, hazards static-1/static-0/dinâmico, timing de saída Mealy/Moore e CPI de hazard de controle com branch-predict. A factory do Dispositivo Vivo ainda roda; Seletor de demanda é pressão opcional / escala opcional, não timer de falha. Domínios fracos do mapa de falha entregam um living primário mais eletivas de especialidade — reconstrua nas lâmpadas. Baixe Backup em Configurações antes de wipes do SO. FAQ de Suporte · hierarquia para selar uma vez e carimbar largura. Ritmo e área livre de Arq ficam abertos.

### O que são Dispositivo Vivo, demanda e Make Chip?

Lei: factory é tecido + escala opcional — lâmpadas ainda decidem. O Dispositivo Vivo mostra as lâmpadas da sua placa como tecido de display. Seletor de demanda é pressão opcional (soquetes vazios podem parecer famintos — convite a escalar, não timer de FOMO). Make Chip sela uma região que funciona num chip carimbável — sele uma vez quando a lei segurou, depois carimbe largura. Honestidade de quatro estados 0/1/X/Z ainda aparece nas instâncias carimbadas; briga→X e silêncio→Z ficam visíveis nos pinos selados (X=briga). Miolo pMOS/nMOS continua inspecionável dentro dos selos quando você Abre miolo do chip. Eletivas de especialidade (hazards, tri-state/open-drain, Mealy/Moore, branch-predict) continuam profundidade válida de ferramenta fechada antes de dobrar hierarquia. FAQ de Suporte · hierarquia / fim vazio.

### Hierarquia ou muro de portas planas no Dispositivo Vivo?

Lei: hierarquia é selar uma vez e carimbar largura — lâmpadas ainda decidem. Isso é pressão de abstração MIT, não timer de falha. Selecione um pedaço que funciona → Make Chip → carimbe instâncias quando quiser largura; coloque chips selados na placa se a parede plana de portas for a dor. Clique duplo / Abrir miolo do chip para editar; Testar estrutura ainda roda nas lâmpadas do Dispositivo Vivo. Fronteira de posse: sele uma vez quando a lei segurou, depois carimbe largura — não resele cada instância. X/Z e quatro estados ainda aparecem nas instâncias carimbadas — briga ou silêncio fica honesto; fatias de barramento tri-state/open-drain mantêm honestidade de briga/flutuação após selar. Prever → Testar antes de selar; eletivas de hazard e Mealy/Moore continuam profundidade válida de ferramenta fechada antes de dobrar. FAQ de Suporte · factory para pressão opcional do Seletor de demanda; softlock se o tecido apagar.

### Travado em Testar estrutura no Dispositivo Vivo?

Lei: Prever → Testar → Por quê nas lâmpadas — uma linha honesta. Prever primeiro — trave a primeira linha, depois o teste de estrutura (Testar estrutura). Toasts de falha nomeiam o coach MIT (missão) e Por quê? no erro. Uma linha falhando basta para aprender; uma linha honesta vence um muro de vetores. Largura acima do orçamento é convite a Make Chip, não trava — Por quê? ainda abre no erro. Quatro estados: drive 0/1, X=briga, Z=silêncio. Glitch/hazard e hazards momentâneos static-1 aparecem nas lâmpadas do Dispositivo Vivo quando a lei quebra; codificação async Gray e códigos ilegais one-hot importam em labs sequenciais. Metastab de dois flops ainda vale. Preveja, rode o teste, use a ponte do coach. FAQ de Suporte · softlock se o tecido apagar; hierarchy para selar/carimbar após um pedaço que funciona.

### O que acontece depois do exame Gate-1 no Dispositivo Vivo?

Lei: escolha de caminho é profundidade, não parede. Escolha um caminho de arquitetura (ou ofício lógico). Ele aprofunda labs do Dispositivo Vivo — De Morgan, mapas K, mux, FSMs one-hot, ciclo único CPI≈1, caminho de dados, cache AMAT, handshake valid/ready — caminho é profundidade, não parede, e não timer de falha. Depois do cert Gate-1 você pode subir boolean → sequencial → largura → estrutura → RV → p1, ou ficar no Ofício lógico. Eletivas desbloqueiam com cada estágio: hazards static/dinâmicos, barramentos tri-state/open-drain, Mealy/Moore, preditor de desvio — mesas escuras de ferramenta fechada, ainda lei das lâmpadas. Eletivas (Anel de três) e jogo livre ainda rodam física nas lâmpadas. Skin de ISA muda a lente do lab, não o motor de honestidade. Make Chip / carimbo ainda quer Prever → Testar antes de selar. Chips selados ficam ao trocar de caminho. Seletor de demanda é pressão opcional, não timer de falha.

### IA é permitida nos labs do Dispositivo Vivo?

Lei: o agente propõe — você aceita nas lâmpadas. Assistência de IA é opcional e fica off em caminhos rígidos / exame. Quando ligada, o agente só usa ferramentas tipadas numa proposta isolada — nunca JSON cru do projeto no fluxo normal. A IA rascunha; a lei selada continua sua. O agente propõe; você aceita nas lâmpadas depois de Prever → Testar. Rejeitar mantém o Dispositivo Vivo inalterado. Ferramentas tipadas, proposta isolada, Aceitar explícito. Modos rígido e exame mantêm o agente off para honestidade de ferramenta fechada — inclusive mesas de especialidade (hazards, tri-state, Mealy/Moore, branch-predict/preditor). FAQ de Suporte · exame para ferramenta fechada; testStructure para Prever → Por quê.

### Conquistas de eletivas de especialidade

Lei: conquistas espelham maestria. Senso de glitch (hazards static/dinâmico), Disciplina de barramento (tri-state/open-drain/noise-fanout) e Senso de hazard de controle (preditor de desvio) e Timing de saída (Mealy/Moore) desbloqueiam localmente no Dispositivo Vivo — cinza é currículo restante, não paywall. AppID 0 não apaga leis seladas.
