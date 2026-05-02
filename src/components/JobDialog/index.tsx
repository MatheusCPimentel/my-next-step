import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ChevronDown, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/TagInput";
import { ExpandableValue } from "@/components/ExpandableValue";
import { SectionLabel } from "@/components/SectionLabel";
import { AIVerdictCard } from "@/components/AIVerdictCard";
import { HistoryDateEditor } from "@/components/JobDialog/components/HistoryDateEditor";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import { fitScoreClasses } from "@/lib/fitScore";
import type {
  Job,
  JobMatch,
  Signal,
  SignalType,
  Skill,
  SkillBreakdown,
} from "@/pages/Board/types";

type Mode = "create" | "view" | "edit";

interface JobDialogProps {
  mode: Mode;
  job?: Job;
  jobMatch?: JobMatch;
  columnId?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (job: Job) => void;
  onJobUpdate?: (job: Job) => void;
}

const skillSchema = z.object({
  name: z.string(),
  variant: z.enum(["neutral", "success", "warning", "danger"]),
});

type Translate = ReturnType<typeof useT>["t"];

function makeJobSchema(t: Translate) {
  return z.object({
    company: z.string().min(1, t("jobDialog.errors.companyRequired")),
    title: z.string().min(1, t("jobDialog.errors.titleRequired")),
    description: z.string().min(1, t("jobDialog.errors.descriptionRequired")),
    requiredSkills: z
      .array(skillSchema)
      .min(1, t("jobDialog.errors.requiredSkillsMin")),
    niceToHaveSkills: z.array(skillSchema),
    matchVerdict: z.string().optional(),
    contractType: z.string().optional(),
    salary: z.string().optional(),
    benefits: z.string().optional(),
    jobUrl: z.string().optional(),
    notes: z.string().optional(),
  });
}

type FormValues = z.infer<ReturnType<typeof makeJobSchema>>;

function defaultsFromJob(job?: Job): FormValues {
  return {
    company: job?.company ?? "",
    title: job?.title ?? "",
    description: job?.description ?? "",
    requiredSkills: job?.requiredSkills ?? [],
    niceToHaveSkills: job?.niceToHaveSkills ?? [],
    matchVerdict: job?.matchVerdict ?? "",
    contractType: job?.contractType ?? "",
    salary: job?.salary ?? "",
    benefits: job?.benefits ?? "",
    jobUrl: job?.jobUrl ?? "",
    notes: job?.notes ?? "",
  };
}

function fitTone(score: number): {
  text: string;
  bar: string;
  pillBg: string;
} {
  if (score >= 70) {
    return { text: "text-teal", bar: "bg-teal", pillBg: "bg-teal/15" };
  }
  if (score >= 40) {
    return { text: "text-amber", bar: "bg-amber", pillBg: "bg-amber/15" };
  }
  return { text: "text-coral", bar: "bg-coral", pillBg: "bg-coral/15" };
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
      <span
        className={`w-10 text-right text-sm tabular-nums ${tone.text}`}
      >
        {skill.score}%
      </span>
    </div>
  );
}

function SkillSection({
  label,
  skills,
}: {
  label: string;
  skills: SkillBreakdown[];
}) {
  const [open, setOpen] = useState(true);
  if (skills.length === 0) return null;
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
          {skills.map((s) => (
            <SkillBar key={s.name} skill={s} />
          ))}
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

function JobFitToggle({
  active,
  onChange,
  jobLabel,
  myFitLabel,
}: {
  active: boolean;
  onChange: (next: boolean) => void;
  jobLabel: string;
  myFitLabel: string;
}) {
  return (
    <div
      role="switch"
      aria-checked={active}
      className="inline-flex items-center bg-overlay border border-border rounded-full p-0.5 text-xs font-medium"
    >
      <button
        type="button"
        onClick={() => onChange(false)}
        aria-pressed={!active}
        className={`px-3 py-1 rounded-full transition-colors ${
          !active ? "bg-purple text-primary" : "text-muted hover:text-secondary"
        }`}
      >
        {jobLabel}
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        aria-pressed={active}
        className={`px-3 py-1 rounded-full transition-colors ${
          active ? "bg-purple text-primary" : "text-muted hover:text-secondary"
        }`}
      >
        {myFitLabel}
      </button>
    </div>
  );
}

function FitPill({ score }: { score: number }) {
  const fit = fitScoreClasses(score);
  const { t } = useT("board");
  return (
    <span
      className={`inline-flex items-center gap-1 border text-[10px] font-medium px-1.5 py-0.5 rounded-full ${fit.pillTint}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${fit.dot}`} />
      {score}
      {t("jobCard.fitSuffix")}
    </span>
  );
}

function EmptyValue({ label }: { label: string }) {
  return <p className="text-sm text-muted italic">{label}</p>;
}

export function JobDialog(props: JobDialogProps) {
  const { mode, job, jobMatch, open, onOpenChange, onSubmit } = props;
  const { t } = useT(["common", "board"]);

  const [internalMode, setInternalMode] = useState<Mode>(mode);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInternalMode, setPrevInternalMode] = useState<Mode>(mode);
  const [showMyFit, setShowMyFit] = useState(false);

  const schema = useMemo(() => makeJobSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    reset,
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
      setShowMyFit(false);
    }
  }

  if (prevInternalMode !== internalMode) {
    setPrevInternalMode(internalMode);
    reset(defaultsFromJob(job));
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
        columnId: props.columnId!,
        createdAt: now,
        updatedAt: now,
        stageHistory: [{ stage: "Applied", date: now }],
        ...values,
      };
    } else {
      submitted = { ...job!, ...values };
    }
    onSubmit(submitted);
    onOpenChange(false);
  };

  const handleHistoryDateChange = (index: number, newIso: string) => {
    if (!props.job) return;
    const nextHistory = props.job.stageHistory.map((entry, i) =>
      i === index ? { ...entry, date: newIso } : entry,
    );
    props.onJobUpdate?.({ ...props.job, stageHistory: nextHistory });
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
    const fitScore = jobMatch?.fitScore;
    const requiredBreakdown =
      jobMatch?.skillBreakdown.filter((s) => s.required) ?? [];
    const niceBreakdown =
      jobMatch?.skillBreakdown.filter((s) => !s.required) ?? [];
    const verdictTitle = t("board:jobView.aiVerdict");
    const noInfo = t("board:jobView.noInformation");
    const detailsVerdict = job.matchVerdict?.trim() ? job.matchVerdict : noInfo;
    const myFitVerdict = jobMatch?.verdict?.trim() ? jobMatch.verdict : noInfo;

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-3xl sm:max-w-3xl max-h-[90dvh] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
          <DialogHeader className="sr-only">
            <DialogTitle>{titleForMode("view")}</DialogTitle>
            <DialogDescription>{descriptionForMode("view")}</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 pr-10">
            <div className="flex flex-col min-w-0">
              <h2 className="text-2xl font-medium text-primary">
                {job.company}
              </h2>
              <p className="text-sm text-muted">{job.title}</p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {jobMatch ? (
                <JobFitToggle
                  active={showMyFit}
                  onChange={setShowMyFit}
                  jobLabel={t("board:jobView.job")}
                  myFitLabel={t("board:jobView.myFit")}
                />
              ) : (
                <span />
              )}
              <div className="flex items-center gap-2 shrink-0">
                {typeof fitScore === "number" && <FitPill score={fitScore} />}
                {!showMyFit && (
                  <Button
                    size="sm"
                    onClick={() => setInternalMode("edit")}
                  >
                    {t("buttons.edit")}
                  </Button>
                )}
              </div>
            </div>
          </div>

          {showMyFit && jobMatch ? (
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

              <AIVerdictCard title={verdictTitle} verdict={myFitVerdict} />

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
                    />
                    {requiredBreakdown.length > 0 &&
                      niceBreakdown.length > 0 && (
                        <div className="border-t border-border my-3" />
                      )}
                    <SkillSection
                      label={t("board:jobView.niceToHave")}
                      skills={niceBreakdown}
                    />
                  </div>
                </ViewCard>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4 mt-2">
              <AIVerdictCard title={verdictTitle} verdict={detailsVerdict} />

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

          {!showMyFit && job.stageHistory.length > 0 && (
            <div className="border-t border-border mt-4 pt-4 flex flex-col gap-2">
              <SectionLabel as="label">
                {t("jobDialog.fields.history")}
              </SectionLabel>
              <ol className="flex flex-col divide-y divide-border">
                {[...job.stageHistory]
                  .sort(
                    (a, b) =>
                      new Date(a.date).getTime() - new Date(b.date).getTime(),
                  )
                  .map((entry) => {
                    const storedIndex = job.stageHistory.indexOf(entry);
                    return (
                      <li
                        key={`${entry.stage}-${entry.date}`}
                        className="flex items-baseline justify-between gap-3 py-2"
                      >
                        <span className="text-sm text-primary">
                          {entry.stage}
                        </span>
                        <HistoryDateEditor
                          date={entry.date}
                          onChange={(iso) =>
                            handleHistoryDateChange(storedIndex, iso)
                          }
                        />
                      </li>
                    );
                  })}
              </ol>
            </div>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl sm:max-w-3xl max-h-[90dvh] overflow-y-auto pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader>
          <DialogTitle>{titleForMode(internalMode)}</DialogTitle>
          <DialogDescription>
            {descriptionForMode(internalMode)}
          </DialogDescription>
        </DialogHeader>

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
                placeholder={t("jobDialog.placeholders.description")}
                className="min-h-[200px] border border-border rounded-lg"
              />
              {errors.description && (
                <p className={errorText}>{errors.description.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.matchVerdict")}
              </label>
              <Textarea
                {...register("matchVerdict")}
                placeholder={t("jobDialog.placeholders.matchVerdict")}
                className="min-h-[80px] border border-border rounded-lg"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.notes")}
              </label>
              <Textarea
                {...register("notes")}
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
                placeholder={t("jobDialog.placeholders.benefits")}
                className="min-h-[80px] border border-border rounded-lg"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="border-t-0 bg-transparent mx-0 mb-0 p-0 sm:items-center">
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
