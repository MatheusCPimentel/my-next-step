import { describe, it, expect, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { LanguageSwitcher } from "./index";

beforeAll(async () => {
  if (!i18n.isInitialized) {
    await new Promise<void>((resolve) => {
      i18n.on("initialized", () => resolve());
    });
  }
});

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(async () => {
  await i18n.changeLanguage("en");
});

describe("LanguageSwitcher", () => {
  it("renders all three language buttons in expanded mode", () => {
    render(<LanguageSwitcher collapsed={false} />);

    expect(
      screen.getByRole("button", { name: /english/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /portuguese/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /spanish/i }),
    ).toBeInTheDocument();
  });

  it("changes the active language when a flag is clicked in expanded mode", async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher collapsed={false} />);

    await user.click(screen.getByRole("button", { name: /portuguese/i }));

    expect(i18n.resolvedLanguage).toBe("pt");
  });

  it("marks only the current language button as pressed", async () => {
    await i18n.changeLanguage("pt");
    render(<LanguageSwitcher collapsed={false} />);

    // After switching to pt, labels are translated: Inglês / Português / Espanhol
    expect(
      screen.getByRole("button", { name: /português/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /inglês/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByRole("button", { name: /espanhol/i })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("renders a single switch-language button in collapsed mode", () => {
    render(<LanguageSwitcher collapsed={true} />);

    const buttons = screen.getAllByRole("button", { name: /switch language/i });
    expect(buttons).toHaveLength(1);
  });

  it("cycles en -> pt -> es -> en when the collapsed button is clicked", async () => {
    const user = userEvent.setup();
    render(<LanguageSwitcher collapsed={true} />);
    const button = screen.getByRole("button", { name: /switch language/i });

    await user.click(button);
    expect(i18n.resolvedLanguage).toBe("pt");

    await user.click(button);
    expect(i18n.resolvedLanguage).toBe("es");

    await user.click(button);
    expect(i18n.resolvedLanguage).toBe("en");
  });
});
