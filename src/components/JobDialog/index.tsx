import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronDown, ExternalLink, MoreVertical, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/TagInput";
import { ExpandableValue } from "@/components/ExpandableValue";
import { SectionLabel } from "@/components/SectionLabel";
import { AIVerdictCard } from "@/components/AIVerdictCard";
import { PipelineEditor } from "@/components/PipelineEditor";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import type {
  Job,
  JobMatch,
  Signal,
  SignalType,
  Skill,
  SkillBreakdown,
} from "@/pages/Board/types";

type Mode = "create" | "view" | "edit";

type ViewState = "job" | "myFit" | "pipeline";
type FormViewState = "job" | "pipeline";

export type JobDialogInitialView = ViewState;

interface JobDialogProps {
  mode: Mode;
  job?: Job;
  jobMatch?: JobMatch;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (job: Job) => void;
  onJobUpdate?: (job: Job) => void;
  initialView?: ViewState;
}

const skillSchema = z.object({
  name: z.string(),
  variant: z.enum(["neutral", "success", "warning", "danger"]),
});

const pipelineStageSchema = z.object({
  id: z.string(),
  name: z.string(),
  completedAt: z.string().optional(),
});

type Translate = ReturnType<typeof useT>["t"];

const DESCRIPTION_MAX = 8000;
const NOTES_MAX = 2000;
const BENEFITS_MAX = 1000;

function makeJobSchema(t: Translate) {
  return z.object({
    company: z.string().min(1, t("jobDialog.errors.companyRequired")),
    title: z.string().min(1, t("jobDialog.errors.titleRequired")),
    description: z
      .string()
      .min(1, t("jobDialog.errors.descriptionRequired"))
      .max(
        DESCRIPTION_MAX,
        t("jobDialog.errors.descriptionMax", { max: DESCRIPTION_MAX }),
      ),
    requiredSkills: z
      .array(skillSchema)
      .min(1, t("jobDialog.errors.requiredSkillsMin")),
    niceToHaveSkills: z.array(skillSchema),
    matchVerdict: z.string().optional(),
    contractType: z.string().optional(),
    salary: z.string().optional(),
    benefits: z
      .string()
      .max(
        BENEFITS_MAX,
        t("jobDialog.errors.benefitsMax", { max: BENEFITS_MAX }),
      )
      .optional(),
    jobUrl: z.string().optional(),
    notes: z
      .string()
      .max(NOTES_MAX, t("jobDialog.errors.notesMax", { max: NOTES_MAX }))
      .optional(),
    pipeline: z.array(pipelineStageSchema),
    currentStageId: z.string().nullable(),
  });
}

type FormValues = z.infer<ReturnType<typeof makeJobSchema>>;

function toNeutralSkills(skills: Skill[] | undefined): Skill[] {
  return (skills ?? []).map((s) => ({ ...s, variant: "neutral" }));
}

function defaultsFromJob(job?: Job): FormValues {
  return {
    company: job?.company ?? "",
    title: job?.title ?? "",
    description: job?.description ?? "",
    requiredSkills: toNeutralSkills(job?.requiredSkills),
    niceToHaveSkills: toNeutralSkills(job?.niceToHaveSkills),
    matchVerdict: job?.matchVerdict ?? "",
    contractType: job?.contractType ?? "",
    salary: job?.salary ?? "",
    benefits: job?.benefits ?? "",
    jobUrl: job?.jobUrl ?? "",
    notes: job?.notes ?? "",
    pipeline: job?.pipeline ?? [],
    currentStageId: job?.currentStageId ?? null,
  };
}

function fitTone(score: number): {
  text: string;
  bar: string;
} {
  if (score >= 70) {
    return { text: "text-teal", bar: "bg-teal" };
  }
  if (score >= 40) {
    return { text: "text-amber", bar: "bg-amber" };
  }
  return { text: "text-coral", bar: "bg-coral" };
}

const SIGNAL_DOT_CLASS: Record<SignalType, string> = {
  positive: "bg-teal",
  warning: "bg-amber",
  negative: "bg-coral",
};

function ViewCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-2">
      <SectionLabel tone="muted">{label}</SectionLabel>
      {children}
    </div>
  );
}

function SkillPills({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) {
    return <span className="text-sm text-muted">—</span>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {skills.map((s) => (
        <span
          key={s.name}
          className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-surface border border-border text-secondary"
        >
          {s.name}
        </span>
      ))}
    </div>
  );
}

function SignalBullets({ signals }: { signals: Signal[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {signals.map((s, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-primary">
          <span
            className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${SIGNAL_DOT_CLASS[s.type]}`}
          />
          <span className="leading-relaxed">{s.text}</span>
        </li>
      ))}
    </ul>
  );
}

function SkillBar({ skill }: { skill: SkillBreakdown }) {
  const tone = fitTone(skill.score);
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 shrink-0 text-sm text-primary truncate">
        {skill.name}
      </span>
      <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${tone.bar}`}
          style={{ width: `${skill.score}%` }}
        />
      </div>
      <span className={`w-10 text-right text-sm tabular-nums ${tone.text}`}>
        {skill.score}%
      </span>
    </div>
  );
}

const SKILL_PREVIEW_LIMIT = 5;

function SkillSection({
  label,
  skills,
  showMoreLabel,
  showLessLabel,
}: {
  label: string;
  skills: SkillBreakdown[];
  showMoreLabel: (hidden: number) => string;
  showLessLabel: string;
}) {
  const [open, setOpen] = useState(true);
  const [showAll, setShowAll] = useState(false);
  if (skills.length === 0) return null;
  const sorted = [...skills].sort((a, b) => b.score - a.score);
  const visible = showAll ? sorted : sorted.slice(0, SKILL_PREVIEW_LIMIT);
  const hidden = sorted.length - SKILL_PREVIEW_LIMIT;
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center justify-between gap-2 text-sm text-secondary hover:text-primary transition-colors"
      >
        <span>{label}</span>
        <ChevronDown
          size={14}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="flex flex-col gap-2 pt-1">
          {visible.map((s) => (
            <SkillBar key={s.name} skill={s} />
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="self-start text-xs text-purple-soft hover:text-purple-mid transition-colors"
            >
              {showAll ? showLessLabel : showMoreLabel(hidden)}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  score,
  toneClass,
}: {
  label: string;
  score: number;
  toneClass: string;
}) {
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col items-center gap-1">
      <span className={`text-3xl font-medium tabular-nums ${toneClass}`}>
        {score}
      </span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

interface ViewSegment<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
  disabledReason?: string;
}

function ViewToggle<T extends string>({
  active,
  onChange,
  segments,
}: {
  active: T;
  onChange: (next: T) => void;
  segments: ViewSegment<T>[];
}) {
  return (
    <div
      role="tablist"
      className="inline-flex items-center bg-overlay border border-border rounded-full p-0.5 text-[10px] sm:text-xs font-medium w-fit max-w-full overflow-x-auto"
    >
      {segments.map((seg) => {
        const isActive = active === seg.value;
        const baseClass = `px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
          isActive
            ? "bg-purple text-primary"
            : seg.disabled
              ? "text-muted/60 cursor-not-allowed"
              : "text-muted hover:text-secondary"
        }`;
        if (seg.disabled && seg.disabledReason) {
          return (
            <Tooltip key={seg.value}>
              <TooltipTrigger asChild>
                <span
                  role="tab"
                  aria-selected={isActive}
                  aria-disabled
                  tabIndex={0}
                  className={`${baseClass} inline-flex items-center`}
                >
                  {seg.label}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-[220px] text-center">
                <p>{seg.disabledReason}</p>
              </TooltipContent>
            </Tooltip>
          );
        }
        return (
          <button
            key={seg.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(seg.value)}
            className={baseClass}
          >
            {seg.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyValue({ label }: { label: string }) {
  return <p className="text-sm text-muted italic">{label}</p>;
}

export function JobDialog(props: JobDialogProps) {
  const {
    mode,
    job,
    jobMatch,
    open,
    onOpenChange,
    onSubmit,
    onJobUpdate,
    initialView,
  } = props;
  const { t } = useT(["common", "board"]);

  const [internalMode, setInternalMode] = useState<Mode>(mode);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInternalMode, setPrevInternalMode] = useState<Mode>(mode);
  const [view, setView] = useState<ViewState>(initialView ?? "job");
  const [formView, setFormView] = useState<FormViewState>("job");

  const schema = useMemo(() => makeJobSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultsFromJob(job),
  });

  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      setInternalMode(mode);
      setPrevInternalMode(mode);
      reset(defaultsFromJob(job));
      setView(initialView ?? "job");
      setFormView("job");
    }
  }

  if (prevInternalMode !== internalMode) {
    setPrevInternalMode(internalMode);
    reset(defaultsFromJob(job));
    setFormView("job");
  }

  const isEditable = internalMode !== "view";

  const titleForMode = (m: Mode): string => {
    if (m === "create") return t("jobDialog.title.create");
    if (m === "edit") return t("jobDialog.title.edit");
    return t("jobDialog.title.view");
  };

  const descriptionForMode = (m: Mode): string => {
    if (m === "create") return t("jobDialog.description.create");
    if (m === "edit") return t("jobDialog.description.edit");
    return t("jobDialog.description.view");
  };

  const onValid = (values: FormValues) => {
    let submitted: Job;
    if (mode === "create") {
      const now = new Date().toISOString();
      submitted = {
        ...(props.job ?? {}),
        id: genId(),
        status: "applied",
        createdAt: now,
        updatedAt: now,
        ...values,
      };
    } else {
      submitted = { ...job!, ...values };
    }
    onSubmit(submitted);
    onOpenChange(false);
  };

  const handleCancel = () => {
    if (mode === "create") {
      onOpenChange(false);
    } else {
      reset(defaultsFromJob(job));
      setInternalMode("view");
    }
  };

  const fieldLabel = "text-xs text-secondary";
  const errorText = "text-red-500 text-xs";

  if (internalMode === "view" && job) {
    const requiredBreakdown =
      jobMatch?.skillBreakdown.filter((s) => s.required) ?? [];
    const niceBreakdown =
      jobMatch?.skillBreakdown.filter((s) => !s.required) ?? [];
    const verdictTitle = t("board:jobView.aiVerdict");
    const noInfo = t("board:jobView.noInformation");
    const hasJobVerdict = !!job.matchVerdict?.trim();
    const hasMyFitVerdict = !!jobMatch?.verdict?.trim();
    const segments: ViewSegment<ViewState>[] = [
      { value: "job", label: t("board:jobView.job") },
      {
        value: "myFit",
        label: t("board:jobView.myFit"),
        disabled: !jobMatch,
        disabledReason: !jobMatch
          ? t("board:jobView.myFitDisabledTooltip")
          : undefined,
      },
      {
        value: "pipeline",
        label: t("board:jobView.pipeline.pipeline"),
      },
    ];
    const effectiveView: ViewState =
      view === "myFit" && !jobMatch ? "job" : view;
    const showMoreLabel = (count: number) =>
      t("board:jobView.showMore", { count });
    const showLessLabel = t("board:jobView.showLess");

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          showCloseButton={false}
          className="w-full min-h-[500px] md:max-w-2xl lg:max-w-3xl max-h-[90dvh] overflow-y-auto overflow-x-hidden content-start pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <DialogHeader className="sr-only">
            <DialogTitle>{titleForMode("view")}</DialogTitle>
            <DialogDescription>{descriptionForMode("view")}</DialogDescription>
          </DialogHeader>

          <div className="relative flex flex-col gap-3 pr-20 sm:flex-row sm:items-center sm:gap-4 sm:pr-0">
            <div className="flex flex-col min-w-0 sm:flex-1">
              <h2 className="text-2xl font-medium text-primary truncate">
                {job.company}
              </h2>
              <p className="text-sm text-muted truncate">{job.title}</p>
            </div>
            {segments.length > 1 && (
              <ViewToggle
                active={effectiveView}
                onChange={setView}
                segments={segments}
              />
            )}
            <div className="absolute top-0 right-0 flex items-center gap-1 sm:static sm:gap-2 sm:shrink-0">
              {effectiveView === "job" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      aria-label={t("board:jobView.moreOptionsAria")}
                      className="w-8 h-8 inline-flex items-center justify-center rounded text-muted hover:text-primary hover:bg-overlay transition-colors bg-transparent border-0 cursor-pointer"
                    >
                      <MoreVertical size={16} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setInternalMode("edit")}>
                      {t("buttons.edit")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              <button
                type="button"
                aria-label={t("board:jobView.closeAria")}
                onClick={() => onOpenChange(false)}
                className="w-8 h-8 inline-flex items-center justify-center rounded text-muted hover:text-primary hover:bg-overlay transition-colors bg-transparent border-0 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {effectiveView === "myFit" && jobMatch && (
            <div className="flex flex-col gap-4 mt-2">
              <div className="grid grid-cols-3 gap-3">
                <MetricCard
                  label={t("board:jobView.fit")}
                  score={jobMatch.fitScore}
                  toneClass="text-teal"
                />
                <MetricCard
                  label={t("board:jobView.opportunity")}
                  score={jobMatch.opportunityScore}
                  toneClass="text-purple-soft"
                />
                <MetricCard
                  label={t("board:jobView.environment")}
                  score={jobMatch.environmentScore}
                  toneClass="text-blue"
                />
              </div>

              {hasMyFitVerdict && (
                <AIVerdictCard
                  title={verdictTitle}
                  verdict={jobMatch.verdict}
                />
              )}

              {jobMatch.environmentBullets.length > 0 && (
                <ViewCard label={t("board:jobView.environmentAssessment")}>
                  <SignalBullets signals={jobMatch.environmentBullets} />
                </ViewCard>
              )}

              {jobMatch.skillBreakdown.length > 0 && (
                <ViewCard label={t("board:jobView.skills")}>
                  <div className="flex flex-col">
                    <SkillSection
                      label={t("board:jobView.requiredSkills")}
                      skills={requiredBreakdown}
                      showMoreLabel={showMoreLabel}
                      showLessLabel={showLessLabel}
                    />
                    {requiredBreakdown.length > 0 &&
                      niceBreakdown.length > 0 && (
                        <div className="border-t border-border my-3" />
                      )}
                    <SkillSection
                      label={t("board:jobView.niceToHave")}
                      skills={niceBreakdown}
                      showMoreLabel={showMoreLabel}
                      showLessLabel={showLessLabel}
                    />
                  </div>
                </ViewCard>
              )}
            </div>
          )}

          {effectiveView === "pipeline" && (
            <div className="flex flex-col min-w-0 h-full">
              <PipelineEditor
                pipeline={job.pipeline}
                currentStageId={job.currentStageId}
                jobCreatedAt={job.createdAt}
                onChange={({ pipeline, currentStageId }) =>
                  onJobUpdate?.({
                    ...job,
                    pipeline,
                    currentStageId,
                    updatedAt: new Date().toISOString(),
                  })
                }
              />
            </div>
          )}

          {effectiveView === "job" && (
            <div className="flex flex-col gap-4 mt-2">
              {hasJobVerdict && (
                <AIVerdictCard
                  title={verdictTitle}
                  verdict={job.matchVerdict!}
                />
              )}

              <ViewCard label={t("board:jobView.description")}>
                {job.description?.trim() ? (
                  <ExpandableValue
                    value={job.description}
                    className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
                  />
                ) : (
                  <EmptyValue label={noInfo} />
                )}
              </ViewCard>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ViewCard label={t("board:jobView.requiredSkills")}>
                  <SkillPills skills={job.requiredSkills} />
                </ViewCard>
                <ViewCard label={t("board:jobView.niceToHave")}>
                  <SkillPills skills={job.niceToHaveSkills} />
                </ViewCard>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <ViewCard label={t("board:jobView.contract")}>
                  {job.contractType?.trim() ? (
                    <p className="text-sm text-primary">{job.contractType}</p>
                  ) : (
                    <EmptyValue label={noInfo} />
                  )}
                </ViewCard>
                <ViewCard label={t("board:jobView.salary")}>
                  {job.salary?.trim() ? (
                    <p className="text-sm text-primary">{job.salary}</p>
                  ) : (
                    <EmptyValue label={noInfo} />
                  )}
                </ViewCard>
              </div>

              <ViewCard label={t("board:jobView.benefits")}>
                {job.benefits?.trim() ? (
                  <ExpandableValue
                    value={job.benefits}
                    className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
                  />
                ) : (
                  <EmptyValue label={noInfo} />
                )}
              </ViewCard>

              <ViewCard label={t("board:jobView.jobUrl")}>
                {job.jobUrl?.trim() ? (
                  <a
                    href={job.jobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-purple-soft hover:text-purple-mid break-all"
                  >
                    <span className="break-all">{job.jobUrl}</span>
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                ) : (
                  <EmptyValue label={noInfo} />
                )}
              </ViewCard>

              <ViewCard label={t("board:jobView.notes")}>
                {job.notes?.trim() ? (
                  <ExpandableValue
                    value={job.notes}
                    className="text-sm text-primary leading-relaxed whitespace-pre-wrap"
                  />
                ) : (
                  <EmptyValue label={noInfo} />
                )}
              </ViewCard>
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  const formSegments: ViewSegment<FormViewState>[] = [
    { value: "job", label: t("board:jobView.job") },
    { value: "pipeline", label: t("board:jobView.pipeline.pipeline") },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-3xl max-h-[90dvh] overflow-y-auto overflow-x-hidden pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader className="mb-2 sm:mb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="flex flex-col gap-2 min-w-0">
              <DialogTitle>{titleForMode(internalMode)}</DialogTitle>
              <DialogDescription>
                {descriptionForMode(internalMode)}
              </DialogDescription>
            </div>
            {internalMode === "create" && (
              <div className="sm:shrink-0">
                <ViewToggle
                  active={formView}
                  onChange={setFormView}
                  segments={formSegments}
                />
              </div>
            )}
          </div>
        </DialogHeader>

        <div
          className={
            internalMode !== "create" || formView === "job" ? "block" : "hidden"
          }
        >
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.company")}{" "}
                  <span className="text-muted">*</span>
                </label>
                <Input
                  {...register("company")}
                  placeholder={t("jobDialog.placeholders.company")}
                />
                {errors.company && (
                  <p className={errorText}>{errors.company.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.title")}{" "}
                  <span className="text-muted">*</span>
                </label>
                <Input
                  {...register("title")}
                  placeholder={t("jobDialog.placeholders.title")}
                />
                {errors.title && (
                  <p className={errorText}>{errors.title.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.description")}{" "}
                  <span className="text-muted">*</span>
                </label>
                <Textarea
                  {...register("description")}
                  maxLength={DESCRIPTION_MAX}
                  error={errors.description?.message}
                  placeholder={t("jobDialog.placeholders.description")}
                  className="min-h-[200px] border border-border rounded-lg"
                />
              </div>

              {!!job?.matchVerdict?.trim() && (
                <div className="flex flex-col gap-1">
                  <label className={fieldLabel}>
                    {t("jobDialog.fields.matchVerdict")}
                  </label>
                  <div className="min-h-[80px] border border-border rounded-lg px-3 py-2 text-sm italic text-muted whitespace-pre-wrap leading-relaxed">
                    {job.matchVerdict}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.notes")}
                </label>
                <Textarea
                  {...register("notes")}
                  maxLength={NOTES_MAX}
                  error={errors.notes?.message}
                  placeholder={t("jobDialog.placeholders.notes")}
                  className="min-h-[80px] border border-border rounded-lg"
                />
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.requiredSkills")}{" "}
                  <span className="text-muted">*</span>
                </label>
                <Controller
                  name="requiredSkills"
                  control={control}
                  render={({ field }) => (
                    <TagInput
                      value={field.value}
                      onChange={field.onChange}
                      isEditable={isEditable}
                      defaultVariant="neutral"
                    />
                  )}
                />
                {errors.requiredSkills && (
                  <p className={errorText}>{errors.requiredSkills.message}</p>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.niceToHaveSkills")}
                </label>
                <Controller
                  name="niceToHaveSkills"
                  control={control}
                  render={({ field }) => (
                    <TagInput
                      value={field.value}
                      onChange={field.onChange}
                      isEditable={isEditable}
                      defaultVariant="neutral"
                    />
                  )}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.contractType")}
                </label>
                <Input
                  {...register("contractType")}
                  placeholder={t("jobDialog.placeholders.contractType")}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.salary")}
                </label>
                <Input
                  {...register("salary")}
                  placeholder={t("jobDialog.placeholders.salary")}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.jobUrl")}
                </label>
                <Input
                  {...register("jobUrl")}
                  placeholder={t("jobDialog.placeholders.jobUrl")}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.benefits")}
                </label>
                <Textarea
                  {...register("benefits")}
                  maxLength={BENEFITS_MAX}
                  error={errors.benefits?.message}
                  placeholder={t("jobDialog.placeholders.benefits")}
                  className="min-h-[80px] border border-border rounded-lg"
                />
              </div>
            </div>
          </div>
        </div>

        {internalMode === "create" && (
          <div className={formView === "pipeline" ? "block" : "hidden"}>
            <Controller
              name="pipeline"
              control={control}
              render={({ field }) => {
                const csid = watch("currentStageId");
                return (
                  <PipelineEditor
                    pipeline={field.value}
                    currentStageId={csid}
                    onChange={({ pipeline, currentStageId }) => {
                      field.onChange(pipeline);
                      setValue("currentStageId", currentStageId);
                    }}
                  />
                );
              }}
            />
          </div>
        )}

        <DialogFooter className="bg-transparent mx-0 mb-0 mt-6 p-0 pt-4 border-t border-border sm:items-center">
          <span className="text-muted text-xs sm:mr-auto">
            {t("jobDialog.requiredFields")}
          </span>
          <Button variant="outline" onClick={handleCancel}>
            {t("buttons.cancel")}
          </Button>
          <Button onClick={handleSubmit(onValid)}>{t("buttons.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
