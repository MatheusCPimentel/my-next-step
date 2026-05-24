import { describe, it, expect, beforeAll } from "vitest";
import i18n from "./index";
import en from "./locales/en";
import pt from "./locales/pt";
import es from "./locales/es";
import { NAMESPACES } from "./config";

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

  it("collapses Spanish regional codes to es", async () => {
    await i18n.changeLanguage("es-MX");

    expect(i18n.resolvedLanguage).toBe("es");
    expect(i18n.t("nav.dashboard")).toBe("Panel");
    expect(i18n.t("nav.dashboard")).not.toBe("Dashboard");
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

function collectKeys(obj: unknown, prefix = ""): string[] {
  if (obj === null || typeof obj !== "object") return [];
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object") {
      keys.push(...collectKeys(v, path));
    } else {
      keys.push(path);
    }
  }
  return keys.sort();
}

describe("locale key-shape parity", () => {
  for (const ns of NAMESPACES) {
    it(`es.${ns} has the same keys as en.${ns}`, () => {
      const enKeys = collectKeys(en[ns]);
      const esKeys = collectKeys(es[ns]);
      expect(esKeys).toEqual(enKeys);
    });

    it(`pt.${ns} has the same keys as en.${ns}`, () => {
      const enKeys = collectKeys(en[ns]);
      const ptKeys = collectKeys(pt[ns]);
      expect(ptKeys).toEqual(enKeys);
    });
  }
});
