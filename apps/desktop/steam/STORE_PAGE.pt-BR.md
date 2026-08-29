# Signal Foundry — rascunho da loja Steam (pt-BR)

## Descrição curta (300 chars)

Preveja antes da sim, modele sinais ao vivo, Make Chip, seletor de demanda opcional, da lâmpada ao RISC‑V. Fábrica zen + estúdio digital sério. Academia alinhada ao MIT opcional — não é MIT oficial.

## Sobre este jogo

Signal Foundry é uma **fábrica de sinais** e estúdio de sistemas digitais, first-browser, pronta para Steam:

- **Construa → Preveja → teste → seletor de demanda opcional → Make Chip → carimbe em escala**
- **Dispositivo Vivo + seletor de demanda opcional** — o tecido pode ficar faminto quando você sobe a pressão; nunca um timer de FOMO
- Missões **Prever → montar → testar** (comprometa-se antes do sim); Academia fechada opcional
- Placas vivas para labs combinacionais, sequenciais, FSM e mini-CPU
- Eletivas de especialidade ficam profundidade honesta de ferramenta fechada no Dispositivo Vivo: hazards static-1/static-0/dinâmico, disciplina de barramento tri-state/open-drain, timing Mealy/Moore, preditor de desvio / hazard de controle, miolo CMOS — as lâmpadas ainda decidem. Reskins de arquivo ficam pesquisáveis, não no trilho padrão.
- Exame Gate-1 cronometrado + recuperação espaçada
- Trilhas de arquitetura e caminho de dados (RISC-V, ARM, x86, craft lógico)
- Conquistas locais rastreiam domínio de lâmpadas até labs vivos mais densos; narrativas de estágio do eixo guardam um catálogo Gate-2 e eletivas de especialidade em domínios fracos; Transferência completa · 42 conquistas locais (quiz de caminho Gate-2) sem exigir AppID ao vivo durante o desenvolvimento.
- Conquistas locais mapeadas para Steamworks (maestria de especialidade: hazards, disciplina de barramento, preditor de desvio)
- Importação Logisim `.circ` é casca segura classificada — **não** paridade total com Logisim-evolution; nada some em silêncio
- Build Electron offline com dumps de crash para QA
- **Progresso local-first** (exportar/restaurar backup JSON; ainda sem nuvem silenciosa)
- FAQ de suporte no app (Início + Ajustes, recolhido; expandir Mostrar respostas): trava/softlock, Testar estrutura, exame, Deck, honestidade MIT

Não afiliado ao MIT. Padrão interno de prontidão alinhado a tópicos de cursos como 6.1101.

## Roteiro do trailer cápsula (30–45s)

1. Abertura fria: grade escura, LED Y acende no Dispositivo Vivo. VO: "Não assista a resposta. Preveja."
2. Corte: tabela verdade falha, toast de colapso. VO: "Prove a estrutura."
3. Pressão opcional do seletor de demanda; Make Chip sela uma fatia e carimba cópias no Dispositivo Vivo quando quiser largura. Montagem: meio somador → contador → Lab central CPI · eletiva hazard/barramento na montagem.
4. Seletor de trilha: RISC-V / x86. VO: "Um estúdio. Máquinas mais difíceis."
5. Card final: Signal Foundry · Wishlist · "Construa máquinas. Prove-as."

## Tags

Education, Simulation, Programming, Sandbox, Singleplayer, Design & Illustration

## Automatizado verde (repo — não substitui Steamworks)

- [x] `pnpm gate1:smoke` — cert + trilha completa (**1642+ arquivos / 2099+ testes**)
- [x] Living-spine MIT softlock pack **7/7** + cert spine MIT pack **3/3** + post-cert MIT pack **6/6** (`steam-readiness.mjs`)
- [x] Contratos stranger-quality **1101+** (`steam-readiness.mjs`)
- [x] FAQ de Suporte no app + depot (`SUPPORT_FAQ.pt-BR.md`)
- [x] `steamStore` recusa AppID `0` (sem deep-link falso de wishlist)
- [x] Trilhas MONTAR / RODAR / EXPLICAR + dicas honestas de Lab central

## Checklist honesto (antes da meta 90%+)

- [ ] AppID Steam + depot parceiro configurados
- [ ] Notarização macOS / assinatura Windows
- [ ] Achievements Steamworks alinhados a `achievements.map.json`
- [ ] Travas/softlocks re-verificadas no Steam Deck real
- [ ] Playtest: 10 estranhos, primeiros 30 min, zero softlocks críticos (`STRANGER_PANEL.md`)
- [ ] Trailer + screenshots finais

Até as linhas humanas/Steamworks estarem verdes, o copy da loja deve permanecer em **Early Access ou frame de demo**.

## Paridade com a loja EN

Mantenha `STORE_PAGE.md` e este arquivo alinhados em promessas e bloqueios.
Não use AppID fictício nem claim de rating Steam ao vivo.
