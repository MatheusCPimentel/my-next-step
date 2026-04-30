import { describe, it, expect, beforeAll, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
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
  it("renders the language trigger button in expanded mode", () => {
    render(<LanguageSwitcher collapsed={false} />);

    expect(
      screen.getByRole("button", { name: /switch language/i }),
    ).toBeInTheDocument();
  });

  it("renders the language trigger button in collapsed mode", () => {
    render(<LanguageSwitcher collapsed={true} />);

    expect(
      screen.getByRole("button", { name: /switch language/i }),
    ).toBeInTheDocument();
  });

  it("shows the chevron in expanded mode", () => {
    render(<LanguageSwitcher collapsed={false} />);

    expect(
      screen.getByTestId("language-trigger-chevron"),
    ).toBeInTheDocument();
  });

  it("does not show the chevron in collapsed mode", () => {
    render(<LanguageSwitcher collapsed={true} />);

    expect(screen.queryByTestId("language-trigger-chevron")).toBeNull();
  });

  it(
    "opens a menu with three language items when the trigger is clicked",
    { retry: 2 },
    async () => {
      const user = userEvent.setup();
      render(<LanguageSwitcher collapsed={false} />);

      await user.click(
        screen.getByRole("button", { name: /switch language/i }),
      );

      expect(
        await screen.findByRole("menuitem", { name: /english/i }),
      ).toBeInTheDocument();
      expect(
        await screen.findByRole("menuitem", { name: /português/i }),
      ).toBeInTheDocument();
      expect(
        await screen.findByRole("menuitem", { name: /español/i }),
      ).toBeInTheDocument();
    },
  );

  it(
    "changes the language when a menu item is clicked",
    { retry: 2 },
    async () => {
      const user = userEvent.setup();
      render(<LanguageSwitcher collapsed={false} />);

      await user.click(
        screen.getByRole("button", { name: /switch language/i }),
      );

      const ptItem = await screen.findByRole("menuitem", {
        name: /português/i,
      });
      fireEvent.click(ptItem);

      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(i18n.language).toBe("pt");
    },
  );

  it(
    "marks only the active language item with aria-current",
    { retry: 2 },
    async () => {
      await i18n.changeLanguage("es");
      const user = userEvent.setup();
      render(<LanguageSwitcher collapsed={false} />);

      await user.click(
        screen.getByRole("button", { name: /switch language/i }),
      );

      const esItem = await screen.findByRole("menuitem", { name: /español/i });
      const enItem = await screen.findByRole("menuitem", { name: /english/i });
      const ptItem = await screen.findByRole("menuitem", {
        name: /português/i,
      });

      expect(esItem).toHaveAttribute("aria-current", "true");
      expect(enItem).not.toHaveAttribute("aria-current");
      expect(ptItem).not.toHaveAttribute("aria-current");
    },
  );
});
