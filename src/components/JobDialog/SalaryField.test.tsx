import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { useEffect } from "react";
import {
  act,
  fireEvent,
  render as rtlRender,
  screen,
  type RenderResult,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SalaryField } from "@/components/JobDialog/SalaryField";
import { makeJobSchema, type FormValues } from "@/components/JobDialog/helpers";
import type { Salary } from "@/pages/Board/types";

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

const baseDefaults: FormValues = {
  company: "Acme",
  title: "Senior Engineer",
  description: "Build great products.",
  requiredSkills: [{ name: "React", variant: "neutral" }],
  niceToHaveSkills: [],
  matchVerdict: "",
  contractType: "",
  salary: undefined,
  benefits: "",
  jobUrl: "",
  notes: "",
  pipeline: [],
  currentStageId: null,
};

interface HarnessProps {
  initialSalary?: Salary | undefined;
  onValueChange?: (value: Salary | undefined) => void;
  onSubmit?: (values: FormValues) => void;
}

function Harness({ initialSalary, onValueChange, onSubmit }: HarnessProps) {
  const schema = makeJobSchema(i18n.t.bind(i18n));
  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...baseDefaults, salary: initialSalary },
  });

  const salary = watch("salary");
  useEffect(() => {
    onValueChange?.(salary);
  }, [salary, onValueChange]);

  // Intentionally not wrapping in <form> — Radix Switch's `SwitchBubbleInput`
  // mounts only when the button has a form ancestor, and that path touches
  // ResizeObserver (missing in jsdom). We trigger validation by calling
  // handleSubmit imperatively from a plain button instead.
  return (
    <TooltipProvider>
      <SalaryField control={control} errors={errors} />
      <button
        type="button"
        onClick={() => {
          void handleSubmit((values) => {
            onSubmit?.(values);
          })();
        }}
      >
        submit
      </button>
    </TooltipProvider>
  );
}

function render(ui: Parameters<typeof rtlRender>[0]): RenderResult {
  return rtlRender(ui);
}

// Both the currency popover trigger and the period Select trigger expose
// role="combobox" (Radix Select sets it). Pick the currency one by ruling out
// the Select trigger via its data-slot attribute.
function getCurrencyTrigger(): HTMLElement {
  const triggers = screen.getAllByRole("combobox");
  const match = triggers.find(
    (el) => el.getAttribute("data-slot") !== "select-trigger",
  );
  if (!match) {
    throw new Error("Currency trigger not found");
  }
  return match;
}

describe("SalaryField", () => {
  describe("default render with no salary", () => {
    it("shows a single amount input and no second input (range mode is off)", () => {
      render(<Harness />);

      const numberInputs = screen
        .getAllByRole("spinbutton")
        .filter((el) => (el as HTMLInputElement).type === "number");
      expect(numberInputs).toHaveLength(1);
    });

    it("renders the range toggle in the unchecked state", () => {
      render(<Harness />);

      const switchEl = screen.getByRole("switch");
      expect(switchEl).toHaveAttribute("aria-checked", "false");
    });

    it("displays USD as the currency for English", () => {
      render(<Harness />);

      const currencyTrigger = getCurrencyTrigger();
      expect(currencyTrigger.textContent ?? "").toContain("USD");
    });

    it("displays 'Per year' as the default period", () => {
      render(<Harness />);

      expect(screen.getByText("Per year")).toBeInTheDocument();
    });
  });

  describe("typing an amount in single-value mode", () => {
    it("emits the salary object with the typed min and default currency/period", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Harness onValueChange={onValueChange} />);

      const input = screen.getByRole("spinbutton") as HTMLInputElement;
      await user.type(input, "150000");

      const last = onValueChange.mock.calls.at(-1)?.[0];
      expect(last).toEqual({
        min: 150000,
        max: null,
        currency: "USD",
        period: "year",
      });
    });

    it("resets the form value back to undefined when the amount is cleared", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(<Harness onValueChange={onValueChange} />);

      const input = screen.getByRole("spinbutton") as HTMLInputElement;
      await user.type(input, "100");
      expect(onValueChange.mock.calls.at(-1)?.[0]).toEqual(
        expect.objectContaining({ min: 100 }),
      );

      await user.clear(input);

      expect(onValueChange.mock.calls.at(-1)?.[0]).toBeUndefined();
    });
  });

  describe("range toggle", () => {
    it("reveals a second input and emits a range object when toggled on", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <Harness
          initialSalary={{
            min: 200000,
            max: null,
            currency: "USD",
            period: "year",
          }}
          onValueChange={onValueChange}
        />,
      );

      const switchEl = screen.getByRole("switch");
      await user.click(switchEl);

      const numberInputs = screen
        .getAllByRole("spinbutton")
        .filter((el) => (el as HTMLInputElement).type === "number");
      expect(numberInputs).toHaveLength(2);
      expect(screen.getByText(/^from$/i)).toBeInTheDocument();
      expect(screen.getByText(/^to$/i)).toBeInTheDocument();
      const last = onValueChange.mock.calls.at(-1)?.[0];
      expect(last).toEqual({
        min: 200000,
        max: 200000,
        currency: "USD",
        period: "year",
      });
    });

    it("collapses back to a single input and sets max to null when toggled off", async () => {
      const onValueChange = vi.fn();
      const user = userEvent.setup();
      render(
        <Harness
          initialSalary={{
            min: 100000,
            max: 150000,
            currency: "USD",
            period: "year",
          }}
          onValueChange={onValueChange}
        />,
      );

      const switchEl = screen.getByRole("switch");
      expect(switchEl).toHaveAttribute("aria-checked", "true");

      await user.click(switchEl);

      const numberInputs = screen
        .getAllByRole("spinbutton")
        .filter((el) => (el as HTMLInputElement).type === "number");
      expect(numberInputs).toHaveLength(1);
      const last = onValueChange.mock.calls.at(-1)?.[0];
      expect(last).toEqual({
        min: 100000,
        max: null,
        currency: "USD",
        period: "year",
      });
    });
  });

  describe("default currency follows the active language", () => {
    it("shows BRL on the currency trigger when the language is Portuguese", async () => {
      await act(async () => {
        await i18n.changeLanguage("pt");
      });
      render(<Harness />);

      const currencyTrigger = getCurrencyTrigger();
      expect(currencyTrigger.textContent ?? "").toContain("BRL");
    });

    it("shows USD on the currency trigger when the language is English (after a switch back from pt)", async () => {
      await act(async () => {
        await i18n.changeLanguage("pt");
      });
      await act(async () => {
        await i18n.changeLanguage("en");
      });
      render(<Harness />);

      const currencyTrigger = getCurrencyTrigger();
      expect(currencyTrigger.textContent ?? "").toContain("USD");
    });
  });

  describe("disabled state when amount is empty", () => {
    it("disables the currency combobox trigger when no amount is entered", () => {
      render(<Harness />);

      const currencyTrigger = getCurrencyTrigger();
      expect(currencyTrigger).toBeDisabled();
    });

    it("disables the period select when no amount is entered", () => {
      render(<Harness />);

      const triggers = screen.getAllByRole("combobox");
      const periodTrigger = triggers.find(
        (el) => el.getAttribute("data-slot") === "select-trigger",
      );
      expect(periodTrigger).toBeDefined();
      expect(periodTrigger).toBeDisabled();
    });

    it("preserves currency and period selections after clearing and re-entering the amount", async () => {
      const onValueChange = vi.fn();
      render(
        <Harness
          initialSalary={{
            min: 5000,
            max: null,
            currency: "BRL",
            period: "month",
          }}
          onValueChange={onValueChange}
        />,
      );

      const input = screen.getByRole("spinbutton") as HTMLInputElement;
      fireEvent.change(input, { target: { value: "" } });
      expect(onValueChange.mock.calls.at(-1)?.[0]).toBeUndefined();

      fireEvent.change(input, { target: { value: "8000" } });

      const last = onValueChange.mock.calls.at(-1)?.[0];
      expect(last).toEqual({
        min: 8000,
        max: null,
        currency: "BRL",
        period: "month",
      });
    });
  });

  describe("validation surfaces inline", () => {
    it("shows the salaryMaxGreaterThanMin error text when max is less than min on submit", async () => {
      const user = userEvent.setup();
      render(
        <Harness
          initialSalary={{
            min: 200000,
            max: 100000,
            currency: "USD",
            period: "year",
          }}
        />,
      );

      await user.click(screen.getByRole("button", { name: /submit/i }));

      expect(
        await screen.findByText(
          /maximum must be greater than or equal to minimum/i,
        ),
      ).toBeInTheDocument();
    });

    it("shows the salaryMinPositive error text when min is 0 on submit", async () => {
      const user = userEvent.setup();
      render(
        <Harness
          initialSalary={{
            min: 0,
            max: null,
            currency: "USD",
            period: "year",
          }}
        />,
      );

      await user.click(screen.getByRole("button", { name: /submit/i }));

      expect(
        await screen.findByText(/amount must be greater than zero/i),
      ).toBeInTheDocument();
    });
  });
});
