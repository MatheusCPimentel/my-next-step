import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { TimePicker } from "@/components/TimePicker";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";
import { pad2 } from "@/components/DatePicker/shared";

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

describe("TimePicker", () => {
  describe("desktop", () => {
    beforeEach(() => {
      setMatchMedia(true);
    });

    it("renders children inside a trigger with the open-time-picker aria-label", () => {
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Set time</span>
        </TimePicker>,
      );

      const trigger = screen.getByRole("button", {
        name: /open time picker/i,
      });
      expect(trigger).toBeInTheDocument();
      expect(trigger).toHaveTextContent("Set time");
    });

    it("opens the popover with TIME label, HH/MM inputs, clear button, helper, and footer buttons", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      expect(screen.queryByText("Time")).not.toBeInTheDocument();

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      expect(await screen.findByText("Time")).toBeInTheDocument();
      expect(screen.getByLabelText("Hours")).toBeInTheDocument();
      expect(screen.getByLabelText("Minutes")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /clear time/i }),
      ).toBeInTheDocument();
      expect(screen.getByText("Your local time")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /cancel/i })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
    });

    it("pre-fills HH/MM from an explicit-time date prop", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);

      render(
        <TimePicker date={initialIso} onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const expected = extractLocalParts(initialIso, tz);
      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      expect(hoursInput.value).toBe(pad2(expected.hour as number));
      expect(minutesInput.value).toBe(pad2(expected.minute as number));
    });

    it("renders empty inputs when date is at the noon-UTC sentinel", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      expect(hoursInput.value).toBe("");
      expect(minutesInput.value).toBe("");
    });

    it("clamps HH > 23 to 23 on blur", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      fireEvent.change(hoursInput, { target: { value: "99" } });
      fireEvent.blur(hoursInput);
      expect(hoursInput.value).toBe("23");
    });

    it("clamps MM > 59 to 59 on blur", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      fireEvent.change(minutesInput, { target: { value: "99" } });
      fireEvent.blur(minutesInput);
      expect(minutesInput.value).toBe("59");
    });

    it("clears HH to empty on blur when value is negative", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      fireEvent.change(hoursInput, { target: { value: "-3" } });
      fireEvent.blur(hoursInput);
      expect(hoursInput.value).toBe("");
    });

    it("Clear button empties both HH and MM", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);

      render(
        <TimePicker date={initialIso} onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      await user.click(screen.getByRole("button", { name: /clear time/i }));

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      expect(hoursInput.value).toBe("");
      expect(minutesInput.value).toBe("");
    });

    it("Save with HH/MM entered fires onChange once with composed ISO and closes the popover", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const onChange = vi.fn();
      const initialIso = composeIsoFromLocal("2026-04-15", 9, 0, tz);

      render(
        <TimePicker date={initialIso} onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      fireEvent.change(hoursInput, { target: { value: "16" } });
      fireEvent.change(minutesInput, { target: { value: "45" } });
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      const parts = extractLocalParts(arg, tz);
      const originalParts = extractLocalParts(initialIso, tz);
      expect(parts.ymd).toBe(originalParts.ymd);
      expect(parts.hour).toBe(16);
      expect(parts.minute).toBe(45);
      expect(screen.queryByText("Time")).not.toBeInTheDocument();
    });

    it("Save with both inputs empty emits the noon-UTC sentinel for the existing ymd", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const onChange = vi.fn();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);
      const expectedYmd = extractLocalParts(initialIso, tz).ymd;

      render(
        <TimePicker date={initialIso} onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );
      await user.click(screen.getByRole("button", { name: /clear time/i }));
      await user.click(screen.getByRole("button", { name: /save/i }));

      expect(onChange).toHaveBeenCalledTimes(1);
      expect(onChange).toHaveBeenCalledWith(`${expectedYmd}T12:00:00.000Z`);
    });

    it("popover opens with Save disabled and 'Pick a date first' hint when date is null", async () => {
      const user = userEvent.setup();
      render(
        <TimePicker date={null} onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      const trigger = screen.getByRole("button", {
        name: /open time picker/i,
      });
      expect(trigger).not.toBeDisabled();

      await user.click(trigger);

      expect(await screen.findByText("Pick a date first")).toBeInTheDocument();
      expect(screen.queryByText("Your local time")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
    });

    it("popover opens normally when date is null, but Save click does nothing", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <TimePicker date={null} onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      const minutesInput = screen.getByLabelText("Minutes") as HTMLInputElement;
      fireEvent.change(hoursInput, { target: { value: "10" } });
      fireEvent.change(minutesInput, { target: { value: "20" } });

      const saveBtn = screen.getByRole("button", { name: /save/i });
      await user.click(saveBtn);

      expect(onChange).not.toHaveBeenCalled();
    });

    it("Cancel closes the popover without calling onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );
      await user.click(screen.getByRole("button", { name: /cancel/i }));

      expect(onChange).not.toHaveBeenCalled();
      expect(screen.queryByText("Time")).not.toBeInTheDocument();
    });

    it("Escape closes the popover without calling onChange", async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();
      render(
        <TimePicker date="2026-04-15T12:00:00.000Z" onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );
      await screen.findByText("Time");
      await user.keyboard("{Escape}");

      expect(onChange).not.toHaveBeenCalled();
    });

    it("reopening after cancel shows the original inputs (cancelled draft is discarded)", async () => {
      const user = userEvent.setup();
      const tz = getUserTimezone();
      const initialIso = composeIsoFromLocal("2026-04-15", 9, 15, tz);

      render(
        <TimePicker date={initialIso} onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const hoursInput = screen.getByLabelText("Hours") as HTMLInputElement;
      fireEvent.change(hoursInput, { target: { value: "21" } });
      await user.click(screen.getByRole("button", { name: /cancel/i }));

      await user.click(
        screen.getByRole("button", { name: /open time picker/i }),
      );

      const reopened = screen.getByLabelText("Hours") as HTMLInputElement;
      const original = extractLocalParts(initialIso, tz);
      expect(reopened.value).toBe(pad2(original.hour as number));
    });
  });

  describe("mobile", () => {
    beforeEach(() => {
      setMatchMedia(false);
    });

    it("renders a visually hidden native time input pre-filled from extractLocalParts", () => {
      const tz = getUserTimezone();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);

      const { container } = render(
        <TimePicker date={initialIso} onChange={() => {}}>
          <span>Trigger</span>
        </TimePicker>,
      );

      const input = container.querySelector(
        'input[type="time"]',
      ) as HTMLInputElement | null;
      expect(input).not.toBeNull();
      expect(input!.className).toContain("sr-only");

      const expected = extractLocalParts(initialIso, tz);
      expect(input!.value).toBe(
        `${pad2(expected.hour as number)}:${pad2(expected.minute as number)}`,
      );
    });

    it("changing the input fires onChange with composed ISO preserving the existing ymd", () => {
      const tz = getUserTimezone();
      const onChange = vi.fn();
      const initialIso = composeIsoFromLocal("2026-04-15", 14, 30, tz);
      const originalYmd = extractLocalParts(initialIso, tz).ymd;

      const { container } = render(
        <TimePicker date={initialIso} onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      const input = container.querySelector(
        'input[type="time"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "07:05" } });

      expect(onChange).toHaveBeenCalledTimes(1);
      const arg = onChange.mock.calls[0][0] as string;
      const parts = extractLocalParts(arg, tz);
      expect(parts.ymd).toBe(originalYmd);
      expect(parts.hour).toBe(7);
      expect(parts.minute).toBe(5);
    });

    it("does not call onChange when date is null", () => {
      const onChange = vi.fn();
      const { container } = render(
        <TimePicker date={null} onChange={onChange}>
          <span>Trigger</span>
        </TimePicker>,
      );

      const input = container.querySelector(
        'input[type="time"]',
      ) as HTMLInputElement;
      fireEvent.change(input, { target: { value: "07:05" } });

      expect(onChange).not.toHaveBeenCalled();
    });

    it("trigger button has the disabled attribute when disabled is true", () => {
      render(
        <TimePicker
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
          disabled
        >
          <span>Trigger</span>
        </TimePicker>,
      );

      const trigger = screen.getByRole("button", {
        name: /open time picker/i,
      });
      expect(trigger).toBeDisabled();
    });

    it("mobile hidden input has disabled attribute when disabled prop is true", () => {
      const { container } = render(
        <TimePicker
          date="2026-04-15T12:00:00.000Z"
          onChange={() => {}}
          disabled
        >
          <span>Trigger</span>
        </TimePicker>,
      );

      const input = container.querySelector(
        'input[type="time"]',
      ) as HTMLInputElement;
      expect(input).toBeDisabled();
    });
  });
});
