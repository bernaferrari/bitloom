import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "dock.clearedPathTip",
  "home.hero2",
  "home.how2",
  "home.how3",
  "clear.foldHint",
  "living.makeChipTip",
  "living.emptySocket",
  "status.stampDone",
] as const;

describe("home/factory demand chrome is optional invitation not FOMO", () => {
  it("EN+pt-BR stranger factory tips avoid must-raise / keep-raising FOMO", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(
        /Living Device|Make Chip|Mission|optional|demand|stamp|fabric|Wire|Logic craft/i,
      );
      expect(en.toLowerCase(), k).toMatch(
        /optional|when you want|only when|if you want|if starved/,
      );
      expect(en.toLowerCase(), k).not.toMatch(
        /keep raising|must raise|raise demand —|raise demand until/,
      );
      expect(en, k).not.toMatch(/open Quest for/i);
      expect(pt, k).toMatch(
        /Dispositivo Vivo|Make Chip|Missão|opcional|demanda|carimb|Ofício|Fio/i,
      );
      expect(pt.toLowerCase(), k).toMatch(
        /opcional|quando quiser|só quando|se quiser|se faltar|dá para/,
      );
      expect(pt.toLowerCase(), k).not.toMatch(/continue subindo a demanda|suba a demanda —/);
    }
    expect(t("home.how2", "en")).toMatch(/Living Device/i);
    expect(t("dock.clearedPathTip", "en")).toMatch(/Mission|Logic craft/i);
  });
});
