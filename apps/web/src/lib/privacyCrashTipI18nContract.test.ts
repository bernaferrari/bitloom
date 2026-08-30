import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("privacy + crash tips stay calm in pt-BR", () => {
  it("avoids bare EN storage/local-first/Crash phrasing and keeps Support FAQ", () => {
    const privacy = t("settings.privacyTip", "pt-BR");
    expect(privacy.toLowerCase()).toMatch(/local primeiro|dispositivo/);
    expect(privacy).not.toMatch(/local-first/i);
    expect(privacy).not.toMatch(/\bReset\b/);
    expect(privacy).toMatch(/Suporte/i);

    const crash = t("project.crashTip", "pt-BR");
    expect(crash).toMatch(/armazenamento|Falha local/i);
    expect(crash).not.toMatch(/\bstorage\b/i);
    expect(crash).not.toMatch(/^Crash local/);
    expect(crash).not.toMatch(/\bReset\b/);
    expect(crash).toMatch(/Suporte/i);

    const home = t("home.crashTip", "pt-BR");
    expect(home).toMatch(/reinicie a certificação/i);
    expect(home).not.toMatch(/\bReset\b/);
    expect(home).toMatch(/ajuda de recuperação/i);

    expect(t("home.eyebrow", "pt-BR")).toMatch(/local primeiro/i);
    expect(t("home.eyebrow", "pt-BR")).not.toMatch(/local-first/i);
    expect(t("share.localFirst", "pt-BR")).toMatch(/Local primeiro/i);
    expect(t("share.localFirst", "pt-BR")).not.toMatch(/local-first/i);
    expect(t("share.tipGoal", "pt-BR")).toMatch(/local primeiro/i);
    expect(t("home.backupBlurb", "pt-BR")).toMatch(/local primeiro/i);
    expect(t("home.backupBlurb", "pt-BR")).not.toMatch(/\breset\b/i);
    expect(t("home.backupBlurb", "pt-BR")).toMatch(/Suporte/i);
  });
});
