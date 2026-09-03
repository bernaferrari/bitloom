# Product-name availability research

**Date checked:** 2026-09-03 (UTC-3)  
**Scope:** working-name screening, not legal clearance

This note supersedes neither ADR 0003 nor any player-facing brand file. It is decision preparation for a replacement product name. The internal `@signal-foundry` package scope and the Make Chip name remain unchanged until a name is formally accepted.

## Method

I searched exact quoted names in the Steam storefront, GitHub's repository search/API, and the npm public registry, then checked the corresponding `.com` and `www` URLs with HTTPS on the date above. Search-engine results were used only to discover first-party pages; the evidence below links to those pages. An HTTP `000`/unresolved result is only an observation, not proof that a domain is available. No trademark database, registrar purchase, or legal opinion was used.

## Existing collision

**Signal Foundry is not collision-safe.** Steam lists an unrelated paid game titled *Signal Foundry*, published by Justin Edwards and released July 20, 2026. Its description is a cozy incremental deep-space refinery with automation/resource-management tags—the same store and a materially adjacent audience to this product. See the [official Steam listing](https://store.steampowered.com/app/4874340/Signal_Foundry/). This creates exact-title search, store discoverability, and audience-confusion risk even without deciding a trademark question.

## Candidate screen

The shortlist intentionally avoids combinations built from Logic, Circuit, Signal, Forge, Factory, or Foundry. “Clear” means no exact Steam title or npm package surfaced in this pass; it does **not** mean legally available.

| Candidate | Steam / GitHub / npm observations | Domain/search observations | Assessment |
| --- | --- | --- | --- |
| **Relay Garden** | No exact Steam, GitHub repository, or npm package surfaced in the checks. | `relay-garden.com` and `www.relay-garden.com` did not return a site on check; treat as unverified, not available. | **Recommended working name.** Memorable, ownable-looking, and supports “systems that grow under load” without pretending to be a professional CAD brand. |
| **Clockwork Bloom** | No exact Steam title, GitHub repository, or npm package surfaced. | “Clockwork” is crowded in software—for example, the active [Clockwork Labs GitHub organization](https://github.com/clockworklabs)—and “bloom” is a common graphics term. | Good fantasy, weaker search distinctiveness; retain as reserve only. |
| **Mosaic Relay** | GitHub exact-phrase search returned [karel-nel/mosaic_relay](https://github.com/karel-nel/mosaic_relay); no exact Steam title or npm package surfaced. | `mosaic-relay.com` did not return a site on check, but “Mosaic” and “Relay” are both broad technical terms; search noise is likely. | Usable reserve, but less distinctive than Relay Garden. |
| **Axiom Garden** | GitHub exact-phrase search returned [kasperyhr/axiom-garden](https://github.com/kasperyhr/axiom-garden), described as a visual laboratory for building and simulating rule-driven puzzle worlds; no exact Steam title or npm package surfaced. | `axiom-garden.com` did not return a site on check. “Axiom” is heavily used in software and education. | **Do not select** absent a strong differentiation reason. |
| **Latchlight** | Existing consumer brand with an official product site ([LatchLight](https://latchlight.pt/)) and an identifiable US business name in the vendor record ([Premier vendor list](https://premierinc.com/downloads/Participating-Vendor-List.pdf), p. 36). | `latchlight.com` resolves to an existing site; exact-name search is already owned by baby-care products. | **Reject.** |
| **Gateweave** | Existing UK creative-production company ([Gateweave Studios](https://www.gateweave.co.uk/about)); GitHub search also returns multiple exact/near-exact repositories. | `gateweave.com` redirects to a parked/redirect destination; `.co.uk` is actively used. | **Reject.** |

Additional rejected probes: **Boolean Bloom** is an existing browser puzzle game ([itch.io](https://vexorian.itch.io/boolean-bloom)) with linked source code; **Wiregarden** is an active private-network product and repository ([official GitHub repository](https://github.com/wiregarden-io/wiregarden)); **Copper Bloom** is an active mobile app ([Google Play listing](https://play.google.com/store/apps/details?id=co.copperbloom.gardentrack)).

## Recommendation

Adopt **Relay Garden** as the next working product name, pending a real trademark/domain clearance before any public rename. Suggested positioning line:

> **Relay Garden — Build machines. Grow reliable systems.**

Keep **Make Chip** as the reusable-chip mechanic and product vocabulary. “Relay Garden” gives Play a living, scalable machine fantasy while leaving Studio and Classroom room to describe the same artifact plainly.

## Risks and next gate

This is an availability screen, not legal advice or trademark clearance. Before accepting the name: (1) run a professional trademark search in the intended markets/classes; (2) verify registrar status and acquire the preferred domain/social handles; (3) search Steam, Apple, Google Play, GitHub, npm, and major app stores again immediately before announcement; and (4) test pronunciation and search results in English and pt-BR.
