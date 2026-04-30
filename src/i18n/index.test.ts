import { describe, it, expect, beforeAll } from "vitest";
import i18n from "./index";

beforeAll(async () => {
  if (!i18n.isInitialized) {
    await new Promise<void>((resolve) => {
      i18n.on("initialized", () => resolve());
    });
  }
});

describe("i18n", () => {
  it("collapses regional language codes to their base language via load: 'languageOnly'", async () => {
    await i18n.changeLanguage("pt-BR");

    expect(i18n.resolvedLanguage).toBe("pt");
    expect(i18n.t("nav.dashboard")).toBe("Painel");
  });

  it("falls back to English when changing to an unsupported language", async () => {
    await i18n.changeLanguage("fr");

    expect(i18n.t("nav.dashboard")).toBe("Dashboard");
  });

  it("resolves keys against the default namespace without an ns prefix", async () => {
    await i18n.changeLanguage("en");

    expect(i18n.t("nav.dashboard")).toBe("Dashboard");
  });
});
