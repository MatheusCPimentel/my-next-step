import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import i18n from "@/i18n";
import { Dashboard } from "@/pages/Dashboard";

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

function renderDashboard() {
  return render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>,
  );
}

function getStatCardByLabel(label: string): HTMLElement {
  const labelEl = screen.getByText(label);
  return labelEl.parentElement!;
}

describe("Dashboard", () => {
  describe("greeting", () => {
    it("renders the user's name in the greeting line", () => {
      renderDashboard();

      expect(
        screen.getByRole("heading", { level: 1, name: /john/i }),
      ).toBeInTheDocument();
    });
  });

  describe("pipeline stats", () => {
    it("renders the Applied count from the Board mock data", () => {
      renderDashboard();

      const card = getStatCardByLabel("Applied");
      expect(within(card).getByText("3")).toBeInTheDocument();
    });

    it("renders the Interviewing count as the sum of HR and Technical interviews", () => {
      renderDashboard();

      const card = getStatCardByLabel("Interviewing");
      expect(within(card).getByText("3")).toBeInTheDocument();
    });

    it("renders the Offers count from the Board mock data", () => {
      renderDashboard();

      const card = getStatCardByLabel("Offers");
      expect(within(card).getByText("1")).toBeInTheDocument();
    });

    it("renders the Weak points total from the LevelUp mock data", () => {
      renderDashboard();

      const card = getStatCardByLabel("Weak points");
      expect(within(card).getByText("6")).toBeInTheDocument();
    });
  });

  describe("LevelUp summary", () => {
    it("renders the Algorithms category with its weak point count", () => {
      renderDashboard();

      const row = screen.getByText("Algorithms").closest("li")!;
      expect(within(row).getByText("3")).toBeInTheDocument();
    });

    it("renders the System Design category with its weak point count", () => {
      renderDashboard();

      const row = screen.getByText("System Design").closest("li")!;
      expect(within(row).getByText("2")).toBeInTheDocument();
    });

    it("renders the Behavioral category with its weak point count", () => {
      renderDashboard();

      const row = screen.getByText("Behavioral").closest("li")!;
      expect(within(row).getByText("1")).toBeInTheDocument();
    });

    it("links to the LevelUp page", () => {
      renderDashboard();

      const heading = screen.getByRole("heading", { name: /^levelup$/i });
      const link = heading.closest("a");
      expect(link).toHaveAttribute("href", "/levelup");
    });
  });

  describe("quick actions", () => {
    it("links the Board card to /board", () => {
      renderDashboard();

      const link = screen.getByRole("link", { name: /board.*track applications/i });
      expect(link).toHaveAttribute("href", "/board");
    });

    it("links the Resume Analyzer card to /resume", () => {
      renderDashboard();

      const link = screen.getByRole("link", {
        name: /resume analyzer.*ai feedback/i,
      });
      expect(link).toHaveAttribute("href", "/resume");
    });

    it("links the Job Match card to /job-match", () => {
      renderDashboard();

      const link = screen.getByRole("link", { name: /job match.*score how well/i });
      expect(link).toHaveAttribute("href", "/job-match");
    });

    it("links the LevelUp quick action card to /levelup", () => {
      renderDashboard();

      const link = screen.getByRole("link", {
        name: /levelup.*turn rejections/i,
      });
      expect(link).toHaveAttribute("href", "/levelup");
    });
  });

  describe("recent activity", () => {
    it("renders a 'moved' row with the company name from the mock", () => {
      renderDashboard();

      expect(screen.getByText(/stripe/i)).toBeInTheDocument();
      expect(screen.getByText(/technical interview/i)).toBeInTheDocument();
    });

    it("renders an 'added' row with the company name from the mock", () => {
      renderDashboard();

      expect(screen.getByText(/linear/i)).toBeInTheDocument();
    });

    it("renders a 'discarded' row with the company name from the mock", () => {
      renderDashboard();

      expect(screen.getByText(/acme corp/i)).toBeInTheDocument();
    });
  });
});
