# Signal Foundry — rascunho da loja Steam (pt-BR)

## Descrição curta (300 chars)
Construa máquinas digitais que ensinam de volta. Preveja, monte e prove circuitos de portas a núcleos RV32I. Labs estilo MIT, edição fluida, desktop offline — um Logisim melhor para 2026.

## Sobre este jogo
Signal Foundry é uma foundry de circuitos first-browser, pronta para Steam:

- Missões **Prever → montar → testar** (comprometa-se antes do sim)
- Placas vivas para labs combinacionais, sequenciais, FSM e mini-CPU
- Exame Gate-1 cronometrado + recuperação espaçada
- Trilhas de arquitetura (RISC-V, ARM, x86, craft lógico)
- Conquistas locais mapeadas para Steamworks
- Build Electron offline com dumps de crash para QA
- **Progresso local-first** (exportar/restaurar backup JSON; ainda sem nuvem silenciosa)
- FAQ de suporte no app (Início + Ajustes, recolhido; expandir Mostrar respostas): trava/softlock, Testar estrutura, exame, Deck, honestidade MIT

Não afiliado ao MIT. Padrão interno de prontidão alinhado a tópicos de cursos como 6.1910.

## Roteiro do trailer cápsula (30–45s)
1. Abertura fria: grade escura, cursor coloca NOT, carga flui A→Y. VO: "Não assista a resposta. Preveja."
2. Corte: tabela verdade falha, toast de colapso. VO: "Prove a estrutura."
3. Montagem: meio somador, hold de registrador, contador, Lab central CPI 1.0 → 1.16 no load-use.
4. Seletor de trilha: RISC-V / x86. VO: "Um estúdio. Máquinas mais difíceis."
5. Card final: Signal Foundry · Wishlist · "Construa máquinas. Prove-as."

## Tags
Education, Simulation, Programming, Sandbox, Singleplayer, Design & Illustration


## Automatizado verde (repo — não substitui Steamworks)

- [x] `pnpm gate1:smoke` — cert + trilha completa (**838+ arquivos / 1488+ testes**)
- [x] Contratos stranger-quality **294+** (`steam-readiness.mjs`)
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
