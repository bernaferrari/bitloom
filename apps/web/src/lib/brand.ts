/**
 * Player-facing brand copy for the web runtime.
 *
 * Keep package scopes, storage keys and schemas independent of the display name.
 */
export type BrandLocale = "en" | "pt-BR";

export type PlayerBrand = Readonly<{
  name: string;
  monogram: string;
  tagline: string;
  storeDescription: string;
}>;

const BRANDS = {
  en: {
    name: "Bitloom",
    monogram: "BL",
    tagline: "Build machines. Prove them.",
    storeDescription:
      "Make a machine work. Observe its real workload, raise Demand, redesign, Make Chip, and scale. Bitloom is a hands-on digital-systems studio where the simulator tells the truth—one artifact, three ways to learn: Play, Studio, and Classroom.",
  },
  "pt-BR": {
    name: "Bitloom",
    monogram: "BL",
    tagline: "Construa máquinas. Prove-as.",
    storeDescription:
      "Faça uma máquina funcionar. Observe sua carga real, aumente a Demanda, redesenhe, faça Make Chip e escale. Bitloom é um estúdio prático de sistemas digitais em que o simulador diz a verdade — um artefato, três formas de aprender: Play, Studio e Classroom.",
  },
} as const satisfies Record<BrandLocale, PlayerBrand>;

/** Default English player-facing copy. */
export const PLAYER_BRAND: PlayerBrand = BRANDS.en;

export function playerBrand(locale: BrandLocale): PlayerBrand {
  return BRANDS[locale];
}

/**
 * Applies the same player-facing title and description to a browser document.
 * Keeping this at the runtime seam prevents the HTML bootstrap from becoming
 * a second source once the app has loaded.
 */
export function applyPlayerBrandMetadata(document: Document, locale: BrandLocale): void {
  const brand = playerBrand(locale);
  document.title = brand.name;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", brand.storeDescription);
}
