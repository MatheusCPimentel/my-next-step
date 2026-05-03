import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { DatePicker } from "@/components/DatePicker";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";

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

type MatchMediaFn = (query: string) => MediaQueryList;

const ORIGINAL_MATCH_MEDIA = window.matchMedia as MatchMediaFn | undefined;

function setMatchMedia(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) =>
      ({
        matches,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  });
}

afterEach(() => {
  if (ORIGINAL_MATCH_MEDIA) {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: ORIGINAL_MATCH_MEDIA,
    });
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
});

describe("DatePicker", () => {
  describe("desktop", () => {
    beforeEach(() => {
      setMatchMedia(true);
    });

    it("opens the popover with a calendar grid when the trigger is clicked", async () => {
      const user = userEvent.setup();
      render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Apr 15, 2026</span>
        </DatePicker>,
      );

      expect(screen.queryByRole("grid")).not.toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );

      expect(await screen.findByRole("grid")).toBeInTheDocument();
    });

    it("clicking a calendar day calls onChange once with the noon-UTC sentinel by default", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Apr 15, 2026</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );

      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      expect(arg).toBe("2026-05-20T12:00:00.000Z");
    });

    it("with preserveTime=true and an explicit-time current date, picking a new day preserves hour/minute", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const onChange = vi.fn();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);

      render(
        <DatePicker date={initialIso} onChange={onChange} preserveTime>
          <span>Trigger</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );

      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      const parts = extractLocalParts(arg, tz);
      expect(parts.ymd).toBe("2026-05-20");
      expect(parts.hour).toBe(14);
      expect(parts.minute).toBe(30);
    });

    it("with preserveTime=true and a noon-UTC sentinel current date, picking a new day stores noon-UTC for the new day", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();

      render(
        <DatePicker
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
          preserveTime
        >
          <span>Trigger</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );

      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("2026-05-20T12:00:00.000Z");
    });

    it("clicking a day closes the popover", async () => {
      const user = userEvent.setup();
      render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );
      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);

      expect(screen.queryByRole("grid")).not.toBeInTheDocument();
    });

    it("pressing Escape closes without calling onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Trigger</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );
      await screen.findByRole("grid");

      await user.keyboard("{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("disableFutureDates disables future days in the calendar", async () => {
      const user = userEvent.setup();
      // Today is 2026-05-03 per env. May 20th, 2026 is in the future.
      render(
        <DatePicker
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
          disableFutureDates
        >
          <span>Trigger</span>
        </DatePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open date picker/i }),
      );

      const grid = await screen.findByRole("grid");
      const futureDay = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      expect(futureDay).toBeDisabled();
    });
  });

  describe("mobile", () => {
    beforeEach(() => {
      setMatchMedia(false);
    });

    it("renders a visually hidden native date input with the correct value", () => {
      const { container } = render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Apr 15, 2026</span>
        </DatePicker>,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement | null;
      expect(input).not.toBeNull();
      expect(input!.value).toBe("2026-04-15");
      expect(input!.className).toContain("sr-only");
    });

    it("changing the input fires onChange with noon-UTC sentinel by default", () => {
      const onChange = vi.fn();
      const { container } = render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Trigger</span>
        </DatePicker>,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "2026-05-01" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("2026-05-01T12:00:00.000Z");
    });

    it("with preserveTime=true and an explicit-time current date, changing the input preserves hour/minute", () => {
      const onChange = vi.fn();
      const tz = getUserTimezone();
      const initialIso = composeIsoFromLocal("2026-04-15", 9, 45, tz);

      const { container } = render(
        <DatePicker date={initialIso} onChange={onChange} preserveTime>
          <span>Trigger</span>
        </DatePicker>,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "2026-05-01" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      const parts = extractLocalParts(arg, tz);
      expect(parts.ymd).toBe("2026-05-01");
      expect(parts.hour).toBe(9);
      expect(parts.minute).toBe(45);
    });

    it("does not call onChange when the input value is cleared to empty", () => {
      const onChange = vi.fn();
      const { container } = render(
        <DatePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Trigger</span>
        </DatePicker>,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "" } });

      expect(onChange).not.toHaveBeenCalled();
    });

    it("with disableFutureDates the input has a max attribute set to today", () => {
      const onChange = vi.fn();
      const { container } = render(
        <DatePicker
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
          disableFutureDates
        >
          <span>Trigger</span>
        </DatePicker>,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      // Today is 2026-05-03 per env.
      expect(input.getAttribute("max")).toBe("2026-05-03");
    });
  });
});
