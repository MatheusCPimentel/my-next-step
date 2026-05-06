import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MoreVertical, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PipelineEditor } from "@/components/PipelineEditor";
import { useT } from "@/i18n/hooks";
import { genId } from "@/lib/utils";
import type { Job, JobMatch } from "@/pages/Board/types";
import {
  defaultsFromJob,
  makeJobSchema,
  type FormValues,
} from "./helpers";
import { ViewToggle, type ViewSegment } from "./ViewToggle";
import { MyFitPanel } from "./MyFitPanel";
import { JobDetailsPanel } from "./JobDetailsPanel";
import { JobForm } from "./JobForm";

type Mode = "create" | "view" | "edit";

type ViewState = "job" | "myFit" | "pipeline";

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
      setView(initialView ?? "job");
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

  if (internalMode === "view" && job) {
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
            <MyFitPanel jobMatch={jobMatch} />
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

          {effectiveView === "job" && <JobDetailsPanel job={job} />}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <JobForm
      open={open}
      onOpenChange={onOpenChange}
      job={job}
      isEditable={isEditable}
      register={register}
      control={control}
      errors={errors}
      handleSubmit={handleSubmit}
      onValid={onValid}
      onCancel={handleCancel}
      title={titleForMode(internalMode)}
      description={descriptionForMode(internalMode)}
    />
  );
}
