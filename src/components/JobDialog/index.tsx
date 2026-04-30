import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
import { HistoryDateEditor } from "@/components/JobDialog/components/HistoryDateEditor";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import type { Job } from "@/pages/Board/types";

type Mode = "create" | "view" | "edit";

interface JobDialogProps {
  mode: Mode;
  job?: Job;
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

export function JobDialog(props: JobDialogProps) {
  const { mode, job, open, onOpenChange, onSubmit } = props;
  const { t } = useT();

  const [internalMode, setInternalMode] = useState<Mode>(mode);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInternalMode, setPrevInternalMode] = useState<Mode>(mode);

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

  const leftClass =
    internalMode === "view"
      ? "flex-[2] flex flex-col gap-4"
      : "flex-1 flex flex-col gap-4";
  const rightClass =
    internalMode === "view"
      ? "flex-[1] flex flex-col gap-4"
      : "flex-1 flex flex-col gap-4";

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
  const valueText = "text-sm text-primary whitespace-pre-wrap";

  const renderValue = (value: string | undefined) =>
    value ? (
      <p className={valueText}>{value}</p>
    ) : (
      <p className={valueText}>
        <span className="text-muted">—</span>
      </p>
    );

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
          <div className={leftClass}>
            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.company")}{" "}
                <span className="text-muted">*</span>
              </label>
              {isEditable ? (
                <>
                  <Input
                    {...register("company")}
                    placeholder={t("jobDialog.placeholders.company")}
                  />
                  {errors.company && (
                    <p className={errorText}>{errors.company.message}</p>
                  )}
                </>
              ) : (
                renderValue(job?.company)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.title")}{" "}
                <span className="text-muted">*</span>
              </label>
              {isEditable ? (
                <>
                  <Input
                    {...register("title")}
                    placeholder={t("jobDialog.placeholders.title")}
                  />
                  {errors.title && (
                    <p className={errorText}>{errors.title.message}</p>
                  )}
                </>
              ) : (
                renderValue(job?.title)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.description")}{" "}
                <span className="text-muted">*</span>
              </label>
              {isEditable ? (
                <>
                  <Textarea
                    {...register("description")}
                    placeholder={t("jobDialog.placeholders.description")}
                    className="min-h-[200px] border border-border rounded-lg"
                  />
                  {errors.description && (
                    <p className={errorText}>{errors.description.message}</p>
                  )}
                </>
              ) : (
                <ExpandableValue value={job?.description} />
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.matchVerdict")}
              </label>
              {isEditable ? (
                <Textarea
                  {...register("matchVerdict")}
                  placeholder={t("jobDialog.placeholders.matchVerdict")}
                  className="min-h-[80px] border border-border rounded-lg"
                />
              ) : (
                <ExpandableValue value={job?.matchVerdict} />
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.notes")}
              </label>
              {isEditable ? (
                <Textarea
                  {...register("notes")}
                  placeholder={t("jobDialog.placeholders.notes")}
                  className="min-h-[80px] border border-border rounded-lg"
                />
              ) : (
                <ExpandableValue value={job?.notes} />
              )}
            </div>
          </div>

          <div className={rightClass}>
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
              {isEditable && errors.requiredSkills && (
                <p className={errorText}>
                  {errors.requiredSkills.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.niceToHaveSkills")}
              </label>
              {!isEditable && (job?.niceToHaveSkills?.length ?? 0) === 0 ? (
                <p className={valueText}>
                  <span className="text-muted">—</span>
                </p>
              ) : (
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
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.contractType")}
              </label>
              {isEditable ? (
                <Input
                  {...register("contractType")}
                  placeholder={t("jobDialog.placeholders.contractType")}
                />
              ) : (
                renderValue(job?.contractType)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.salary")}
              </label>
              {isEditable ? (
                <Input
                  {...register("salary")}
                  placeholder={t("jobDialog.placeholders.salary")}
                />
              ) : (
                renderValue(job?.salary)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.jobUrl")}
              </label>
              {isEditable ? (
                <Input
                  {...register("jobUrl")}
                  placeholder={t("jobDialog.placeholders.jobUrl")}
                />
              ) : (
                renderValue(job?.jobUrl)
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.benefits")}
              </label>
              {isEditable ? (
                <Textarea
                  {...register("benefits")}
                  placeholder={t("jobDialog.placeholders.benefits")}
                  className="min-h-[80px] border border-border rounded-lg"
                />
              ) : (
                <ExpandableValue value={job?.benefits} />
              )}
            </div>
          </div>
        </div>

        {internalMode === "view" && (job?.stageHistory?.length ?? 0) > 0 && (
          <div className="border-t border-border mt-4 pt-4 flex flex-col gap-2">
            <SectionLabel as="label">
              {t("jobDialog.fields.history")}
            </SectionLabel>
            <ol className="flex flex-col divide-y divide-border">
              {[...job!.stageHistory]
                .sort(
                  (a, b) =>
                    new Date(a.date).getTime() - new Date(b.date).getTime(),
                )
                .map((entry) => {
                  const storedIndex = job!.stageHistory.indexOf(entry);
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

        <DialogFooter className="border-t-0 bg-transparent mx-0 mb-0 p-0 sm:items-center">
          {internalMode !== "view" && (
            <span className="text-muted text-xs sm:mr-auto">
              {t("jobDialog.requiredFields")}
            </span>
          )}
          {internalMode === "view" ? (
            <Button onClick={() => setInternalMode("edit")}>
              {t("buttons.edit")}
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={handleCancel}>
                {t("buttons.cancel")}
              </Button>
              <Button onClick={handleSubmit(onValid)}>
                {t("buttons.save")}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
