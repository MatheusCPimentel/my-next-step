import {
  describe,
  expect,
  it,
  vi,
  beforeAll,
  beforeEach,
  afterEach,
} from "vitest";
import { useState, type ReactElement } from "react";
import {
  render as rtlRender,
  screen,
  type RenderResult,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import i18n from "@/i18n";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PipelineSetupModal } from "@/pages/Board/components/PipelineSetupModal";
import type { Job, PipelineStage } from "@/pages/Board/types";

function render(ui: ReactElement): RenderResult {
  return rtlRender(<TooltipProvider>{ui}</TooltipProvider>);
}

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

const makeJob = (overrides: Partial<Job> = {}): Job => ({
  id: "job-1",
  company: "Acme",
  title: "Senior Engineer",
  description: "Build great products.",
  requiredSkills: [],
  niceToHaveSkills: [],
  status: "applied",
  pipeline: [],
  currentStageId: null,
  createdAt: "2026-04-01T00:00:00.000Z",
  updatedAt: "2026-04-01T00:00:00.000Z",
  ...overrides,
});

interface HarnessProps {
  initialJob: Job | null;
  onConfirm?: (
    pipeline: PipelineStage[],
    currentStageId: string | null,
  ) => void;
  onCancel?: () => void;
}

function Harness({ initialJob, onConfirm = vi.fn(), onCancel }: HarnessProps) {
  const [job, setJob] = useState<Job | null>(initialJob);
  const handleCancel = () => {
    onCancel?.();
    setJob(null);
  };
  return (
    <PipelineSetupModal
      job={job}
      onConfirm={onConfirm}
      onCancel={handleCancel}
    />
  );
}

describe("PipelineSetupModal", () => {
  it("does not render the dialog when job is null", () => {
    render(<Harness initialJob={null} />);

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("renders the dialog with the company name in the title when job is non-null", () => {
    render(<Harness initialJob={makeJob({ company: "Stripe" })} />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText(/Set up the interview pipeline for Stripe/i),
    ).toBeInTheDocument();
  });

  it("disables Confirm when the pipeline is empty", () => {
    render(<Harness initialJob={makeJob()} />);

    const confirm = screen.getByRole("button", { name: /start interviewing/i });
    expect(confirm).toBeDisabled();
  });

  it("enables Confirm and calls onConfirm with pipeline + first stage id after adding a stage", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Harness initialJob={makeJob()} onConfirm={onConfirm} />);

    await user.click(screen.getByRole("button", { name: /^add stage$/i }));
    const input = await screen.findByPlaceholderText(/new stage name/i);
    await user.type(input, "Recruiter call{Enter}");

    const confirm = screen.getByRole("button", { name: /start interviewing/i });
    expect(confirm).not.toBeDisabled();
    await user.click(confirm);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    const [pipeline, currentStageId] = onConfirm.mock.calls[0];
    expect(pipeline).toHaveLength(1);
    expect(pipeline[0].name).toBe("Recruiter call");
    expect(currentStageId).toBe(pipeline[0].id);
  });

  it("calls onCancel and not onConfirm when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    render(
      <Harness
        initialJob={makeJob()}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    await user.click(screen.getByRole("button", { name: /^cancel$/i }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("resets local state when reopened with a different job", async () => {
    const user = userEvent.setup();
    const jobA = makeJob({ id: "a", company: "Acme", pipeline: [] });
    const jobB = makeJob({
      id: "b",
      company: "Stripe",
      pipeline: [{ id: "s1", name: "Initial" }],
      currentStageId: "s1",
    });

    const { rerender } = rtlRender(
      <TooltipProvider>
        <PipelineSetupModal
          job={jobA}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        />
      </TooltipProvider>,
    );

    await user.click(screen.getByRole("button", { name: /^add stage$/i }));
    const input = await screen.findByPlaceholderText(/new stage name/i);
    await user.type(input, "Leftover{Enter}");

    expect(screen.getAllByText("Leftover").length).toBeGreaterThan(0);

    rerender(
      <TooltipProvider>
        <PipelineSetupModal
          job={jobB}
          onConfirm={vi.fn()}
          onCancel={vi.fn()}
        />
      </TooltipProvider>,
    );

    expect(screen.queryByText("Leftover")).toBeNull();
    expect(screen.getAllByText("Initial").length).toBeGreaterThan(0);
  });
});
