import { describe, expect, it, vi, beforeAll, beforeEach, afterEach } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { HistoryDateEditor } from "@/components/JobDialog/components/HistoryDateEditor";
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

function clearMatchMedia() {
  // Remove the property entirely so the component's guard hits.
  Reflect.deleteProperty(window, "matchMedia");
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

describe("HistoryDateEditor", () => {
  describe("display (shared render path)", () => {
    beforeEach(() => {
      setMatchMedia(true);
    });

    it("formats the given ISO date as 'MMM d, yyyy'", () => {
      render(
        <HistoryDateEditor
          date="2026-04-27T12:00:00.000Z"
          onChange={() => {}}
        />,
      );

      expect(screen.getByText("Apr 27, 2026")).toBeInTheDocument();
    });

    it("renders a button with aria-label 'Edit date'", () => {
      render(
        <HistoryDateEditor
          date="2026-04-27T12:00:00.000Z"
          onChange={() => {}}
        />,
      );

      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });
  });

  describe("desktop branch", () => {
    beforeEach(() => {
      setMatchMedia(true);
    });

    it("opens the calendar popover when the pencil button is clicked", async () => {
      const user = userEvent.setup();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
        />,
      );

      expect(screen.queryByRole("grid")).not.toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /edit date/i }));

      expect(await screen.findByRole("grid")).toBeInTheDocument();
    });

    it("calendar pick alone does not call onChange until Save is clicked", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));

      const grid = await screen.findByRole("grid");
      // The calendar opens on the current month (today = 2026-05-03 per test
      // env), so query a day that's actually rendered in the visible grid.
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);

      expect(onChange).not.toHaveBeenCalled();

      await user.click(screen.getByRole("button", { name: /^save$/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      expect(arg).toMatch(/^\d{4}-\d{2}-\d{2}T12:00:00\.000Z$/);
      const day = arg.slice(8, 10);
      expect(day).toBe("20");
    });

    it("returns to the display state after saving a date", async () => {
      const user = userEvent.setup();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));
      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 20th, 2026/,
      });
      await user.click(dayButton);
      await user.click(screen.getByRole("button", { name: /^save$/i }));

      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });

    it("Cancel closes the popover and discards changes", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));
      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 22nd, 2026/,
      });
      await user.click(dayButton);

      await user.click(screen.getByRole("button", { name: /^cancel$/i }));

      expect(onChange).not.toHaveBeenCalled();
    });

    it("closing via Escape discards changes", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));
      const grid = await screen.findByRole("grid");
      const dayButton = within(grid).getByRole("button", {
        name: /May 22nd, 2026/,
      });
      await user.click(dayButton);

      await user.keyboard("{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("does not call onChange when the popover closes without a selection", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));
      await screen.findByRole("grid");

      await user.keyboard("{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("mobile branch", () => {
    beforeEach(() => {
      setMatchMedia(false);
    });

    it("always renders the visually hidden native date input alongside the trigger", () => {
      const { container } = render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
        />,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement | null;
      expect(input).not.toBeNull();
      expect(input!.value).toBe("2026-04-15");
      expect(input!.className).toContain("sr-only");
      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });

    it("calls onChange once with the ISO noon-UTC string when the native input value changes", async () => {
      const onChange = vi.fn();
      const { container } = render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "2026-05-01" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("2026-05-01T12:00:00.000Z");
      // Trigger button stays in place; the user sees no edit-mode swap.
      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });

    it("does not call onChange when the native input is blurred without a change", () => {
      const onChange = vi.fn();
      const { container } = render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.blur(input);

      expect(onChange).not.toHaveBeenCalled();
      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });

    it("normalizes the picked date to noon UTC even when the inbound date is not noon", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(
        <HistoryDateEditor
          date="2026-04-15T03:30:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));
      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      // toYMD reads UTC parts, so inbound 03:30 still shows the same Y-M-D.
      expect(input.value).toBe("2026-04-15");

      fireEvent.change(input, { target: { value: "2026-04-22" } });

      // The picked day forces noon UTC regardless of the inbound 03:30 time.
      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith("2026-04-22T12:00:00.000Z");
    });

    it("does not call onChange when the input value is cleared to empty", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      const { container } = render(
        <HistoryDateEditor
          date="2026-04-15T12:00:00.000Z"
          onChange={onChange}
        />,
      );

      await user.click(screen.getByRole("button", { name: /edit date/i }));

      const input = container.querySelector(
        'input[type="date"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "" } });

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe("withTime", () => {
    describe("desktop", () => {
      beforeEach(() => {
        setMatchMedia(true);
      });

      it("renders hour and minute inputs and clear time button when popover is open", async () => {
        const user = userEvent.setup();
        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));

        expect(
          await screen.findByRole("spinbutton", { name: /hours/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole("spinbutton", { name: /minutes/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole("button", { name: /clear time/i }),
        ).toBeInTheDocument();
        expect(screen.getByText("Your local time")).toBeInTheDocument();
      });

      it("does not render the time column when withTime is omitted", async () => {
        const user = userEvent.setup();
        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        await screen.findByRole("grid");

        expect(
          screen.queryByRole("spinbutton", { name: /hours/i }),
        ).not.toBeInTheDocument();
        expect(
          screen.queryByRole("spinbutton", { name: /minutes/i }),
        ).not.toBeInTheDocument();
        expect(screen.queryByText("Time (optional)")).not.toBeInTheDocument();
        expect(screen.queryByText("Your local time")).not.toBeInTheDocument();
      });

      it("pre-fills inputs from a date with explicit time", async () => {
        const user = userEvent.setup();
        const tz = getUserTimezone();
        const iso = composeIsoFromLocal("2026-04-15", 14, 30, tz);
        const expected = extractLocalParts(iso, tz);

        render(
          <HistoryDateEditor date={iso} onChange={() => {}} withTime />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));

        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        const minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        expect(Number(hour.value)).toBe(expected.hour);
        expect(Number(minute.value)).toBe(expected.minute);
      });

      it("does not pre-fill when given the noon-UTC sentinel", async () => {
        const user = userEvent.setup();
        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));

        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        const minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        expect(hour.value).toBe("");
        expect(minute.value).toBe("");
      });

      it("clamps hours greater than 23 to 23 on blur", async () => {
        const user = userEvent.setup();
        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;

        fireEvent.change(hour, { target: { value: "99" } });
        fireEvent.blur(hour);

        expect(hour.value).toBe("23");
      });

      it("clamps minutes greater than 59 to 59 on blur", async () => {
        const user = userEvent.setup();
        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        const minute = (await screen.findByRole("spinbutton", {
          name: /minutes/i,
        })) as HTMLInputElement;

        fireEvent.change(minute, { target: { value: "75" } });
        fireEvent.blur(minute);

        expect(minute.value).toBe("59");
      });

      it("clear time button empties both inputs", async () => {
        const user = userEvent.setup();
        const tz = getUserTimezone();
        const iso = composeIsoFromLocal("2026-04-15", 9, 5, tz);
        render(
          <HistoryDateEditor date={iso} onChange={() => {}} withTime />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        const minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        expect(hour.value).not.toBe("");
        expect(minute.value).not.toBe("");

        await user.click(screen.getByRole("button", { name: /clear time/i }));

        expect(hour.value).toBe("");
        expect(minute.value).toBe("");
      });

      it("picking a calendar day with hour and minute entered and clicking Save commits an ISO with the time", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        const tz = getUserTimezone();

        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={onChange}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        const minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        fireEvent.change(hour, { target: { value: "14" } });
        fireEvent.change(minute, { target: { value: "30" } });

        const grid = await screen.findByRole("grid");
        const dayButton = within(grid).getByRole("button", {
          name: /May 22nd, 2026/,
        });
        await user.click(dayButton);

        expect(onChange).not.toHaveBeenCalled();

        await user.click(screen.getByRole("button", { name: /^save$/i }));

        expect(onChange).toHaveBeenCalledTimes(1);
        const arg = onChange.mock.calls[0][0] as string;
        const parts = extractLocalParts(arg, tz);
        expect(parts.ymd).toBe("2026-05-22");
        expect(parts.hour).toBe(14);
        expect(parts.minute).toBe(30);
      });

      it("picking a calendar day with empty time inputs and clicking Save commits the noon-UTC sentinel", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={onChange}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        await screen.findByRole("spinbutton", { name: /hours/i });

        const grid = await screen.findByRole("grid");
        const dayButton = within(grid).getByRole("button", {
          name: /May 22nd, 2026/,
        });
        await user.click(dayButton);

        await user.click(screen.getByRole("button", { name: /^save$/i }));

        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("2026-05-22T12:00:00.000Z");
      });

      it("Cancel discards a typed time without committing", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();

        render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={onChange}
            withTime
          />,
        );

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        const hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        const minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        fireEvent.change(hour, { target: { value: "10" } });
        fireEvent.change(minute, { target: { value: "15" } });

        await user.click(screen.getByRole("button", { name: /^cancel$/i }));

        expect(onChange).not.toHaveBeenCalled();
      });

      it("reopening the popover after Cancel shows the original date again", async () => {
        const user = userEvent.setup();
        const tz = getUserTimezone();
        const iso = composeIsoFromLocal("2026-04-15", 9, 5, tz);

        render(
          <HistoryDateEditor date={iso} onChange={() => {}} withTime />,
        );

        // First open: change time, then cancel.
        await user.click(screen.getByRole("button", { name: /edit date/i }));
        let hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        let minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        fireEvent.change(hour, { target: { value: "18" } });
        fireEvent.change(minute, { target: { value: "45" } });

        await user.click(screen.getByRole("button", { name: /^cancel$/i }));

        // Reopen — inputs should reflect the ORIGINAL prop, not the cancelled draft.
        await user.click(screen.getByRole("button", { name: /edit date/i }));
        hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        expect(Number(hour.value)).toBe(9);
        expect(Number(minute.value)).toBe(5);
      });

      it("reopening after Save shows the saved value", async () => {
        const user = userEvent.setup();
        const tz = getUserTimezone();

        function Harness() {
          const [value, setValue] = useState("2026-04-15T12:00:00.000Z");
          return (
            <HistoryDateEditor date={value} onChange={setValue} withTime />
          );
        }

        render(<Harness />);

        await user.click(screen.getByRole("button", { name: /edit date/i }));
        let hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        let minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        fireEvent.change(hour, { target: { value: "11" } });
        fireEvent.change(minute, { target: { value: "22" } });

        await user.click(screen.getByRole("button", { name: /^save$/i }));

        // Reopen — inputs should reflect the saved time.
        await user.click(screen.getByRole("button", { name: /edit date/i }));
        hour = (await screen.findByRole("spinbutton", {
          name: /hours/i,
        })) as HTMLInputElement;
        minute = screen.getByRole("spinbutton", {
          name: /minutes/i,
        }) as HTMLInputElement;

        // Sanity-check via extractLocalParts to handle DST/timezone normalization.
        // We composed via local tz, so saved hour/minute round-trip exactly.
        void tz;
        expect(Number(hour.value)).toBe(11);
        expect(Number(minute.value)).toBe(22);
      });
    });

    describe("mobile", () => {
      beforeEach(() => {
        setMatchMedia(false);
      });

      it("renders a datetime-local input instead of a date input", () => {
        const { container } = render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={() => {}}
            withTime
          />,
        );

        expect(
          container.querySelector('input[type="date"]'),
        ).not.toBeInTheDocument();
        expect(
          container.querySelector('input[type="datetime-local"]'),
        ).toBeInTheDocument();
      });

      it("calls onChange with the correct UTC ISO when the datetime-local input changes", () => {
        const onChange = vi.fn();
        const tz = getUserTimezone();
        const { container } = render(
          <HistoryDateEditor
            date="2026-04-15T12:00:00.000Z"
            onChange={onChange}
            withTime
          />,
        );

        const input = container.querySelector(
          'input[type="datetime-local"]',
        ) as HTMLInputElement;
        fireEvent.change(input, { target: { value: "2026-05-01T09:45" } });

        expect(onChange).toHaveBeenCalledTimes(1);
        const expected = composeIsoFromLocal("2026-05-01", 9, 45, tz);
        expect(onChange).toHaveBeenCalledWith(expected);
      });
    });
  });

  describe("matchMedia guard", () => {
    it("renders without throwing and defaults to desktop when window.matchMedia is undefined", () => {
      clearMatchMedia();

      expect(() =>
        render(
          <HistoryDateEditor
            date="2026-04-27T12:00:00.000Z"
            onChange={() => {}}
          />,
        ),
      ).not.toThrow();

      expect(screen.getByText("Apr 27, 2026")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /edit date/i }),
      ).toBeInTheDocument();
    });
  });
});
