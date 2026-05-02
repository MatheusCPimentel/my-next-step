import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { ConfirmationModal } from "@/components/ConfirmationModal";
import { JobDialog } from "@/components/JobDialog";
import { useT } from "@/i18n/hooks";
import { MOCK_RESULT, PITCH_TEXT } from "@/pages/JobMatch/mockData";
import { makeJobMatchSchema, type FormValues } from "@/pages/JobMatch/types";
import { JobMatchForm } from "@/pages/JobMatch/components/JobMatchForm";
import { JobMatchResult } from "@/pages/JobMatch/components/JobMatchResult";

type Status = "idle" | "loading" | "done";

export function JobMatch() {
  const navigate = useNavigate();
  const { t } = useT(["jobMatch", "common"]);
  const [hasCompletedResumeAnalyzer, setHasCompletedResumeAnalyzer] =
    useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [showPitch, setShowPitch] = useState(false);
  const [pitchLoading, setPitchLoading] = useState(false);
  const [pitchCopied, setPitchCopied] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addedToBoardOpen, setAddedToBoardOpen] = useState(false);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [submittedInput, setSubmittedInput] = useState<{
    title: string;
    description: string;
    additionalContext: string;
  } | null>(null);
  const pitchRef = useRef<HTMLDivElement | null>(null);

  const loadingMessages = useMemo(
    () => [
      t("jobMatch:loading.readingJob"),
      t("jobMatch:loading.identifyingSkills"),
      t("jobMatch:loading.calculatingFit"),
      t("jobMatch:loading.assessingEnvironment"),
      t("jobMatch:loading.preparingResults"),
    ],
    [t],
  );

  const schema = useMemo(() => makeJobMatchSchema(t), [t]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", additionalContext: "" },
  });

  const descriptionValue = watch("description") ?? "";
  const additionalContextValue = watch("additionalContext") ?? "";
  const isDescriptionOverLimit = descriptionValue.length > 8000;
  const isAdditionalContextOverLimit = additionalContextValue.length > 1000;
  const isSubmitDisabled =
    isDescriptionOverLimit || isAdditionalContextOverLimit;

  const onValid = (values: FormValues) => {
    setSubmittedInput({
      title: values.title,
      description: values.description,
      additionalContext: values.additionalContext ?? "",
    });
    setShowPitch(false);
    setPitchLoading(false);
    setStatus("loading");
    // TODO(backend): wrap analyze in try/catch; on failure call toast.error(t("jobMatch:toasts.couldNotAnalyze"))
  };

  const handleGeneratePitch = () => {
    setPitchLoading(true);
    // TODO(backend): wrap pitch generation in try/catch; on failure call toast.error(t("jobMatch:toasts.couldNotGeneratePitch"))
  };

  const handleCopyPitch = async () => {
    try {
      await navigator.clipboard.writeText(PITCH_TEXT);
      setPitchCopied(true);
    } catch {
      toast.error(t("jobMatch:toasts.couldNotCopy"));
    }
  };

  useEffect(() => {
    if (!pitchCopied) return;
    const id = setTimeout(() => setPitchCopied(false), 5000);
    return () => clearTimeout(id);
  }, [pitchCopied]);

  const handleReset = () => {
    setStatus("idle");
    setShowPitch(false);
    setPitchLoading(false);
    setSubmittedInput(null);
    reset({ title: "", description: "", additionalContext: "" });
  };

  const handleAddedToBoard = () => {
    setDialogOpen(false);
    setAddedToBoardOpen(true);
    // TODO(backend): on persistence failure, skip the modal and call:
    // toast.error(t("jobMatch:toasts.couldNotAddToBoard"))
  };

  const handleAddAnotherJob = () => {
    setAddedToBoardOpen(false);
    handleReset();
  };

  const handleGoToBoard = () => {
    setAddedToBoardOpen(false);
    navigate("/board");
  };

  useEffect(() => {
    if (status !== "loading") return;
    const id = setTimeout(() => setStatus("done"), 1500);
    return () => clearTimeout(id);
  }, [status]);

  useEffect(() => {
    if (status !== "loading") {
      setLoadingMessageIndex(0);
      return;
    }
    const id = setInterval(() => {
      setLoadingMessageIndex((i) => (i + 1) % loadingMessages.length);
    }, 600);
    return () => clearInterval(id);
  }, [status, loadingMessages.length]);

  useEffect(() => {
    if (!pitchLoading) return;
    const id = setTimeout(() => {
      setPitchLoading(false);
      setShowPitch(true);
    }, 1000);
    return () => clearTimeout(id);
  }, [pitchLoading]);

  useEffect(() => {
    if (!showPitch) return;
    pitchRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [showPitch]);

  const titleBlock = (
    <div>
      <h1 className="text-primary text-2xl md:text-3xl lg:text-4xl">
        {t("jobMatch:page.title")}
      </h1>
      <p className="text-secondary mt-1">{t("jobMatch:page.subtitle")}</p>
    </div>
  );

  return (
    <div className="relative">
      <div className="mx-auto w-full min-h-[calc(100vh-5rem)] pb-10 flex flex-col gap-8">
        {status === "idle" && (
          <JobMatchForm
            titleBlock={titleBlock}
            register={register}
            handleSubmit={handleSubmit}
            errors={errors}
            onValid={onValid}
            isSubmitDisabled={isSubmitDisabled}
          />
        )}

        {status === "loading" && (
          <>
            {titleBlock}
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-6">
              <Loader2 size={32} className="animate-spin text-purple" />
              <span className="text-secondary text-sm">
                {loadingMessages[loadingMessageIndex]}
              </span>
            </div>
          </>
        )}

        {status === "done" && (
          <JobMatchResult
            titleBlock={titleBlock}
            onReset={handleReset}
            onAddToBoard={() => setDialogOpen(true)}
            pitchRef={pitchRef}
            showPitch={showPitch}
            pitchLoading={pitchLoading}
            pitchCopied={pitchCopied}
            onGeneratePitch={handleGeneratePitch}
            onCopyPitch={handleCopyPitch}
          />
        )}

        <JobDialog
          mode="create"
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          onSubmit={handleAddedToBoard}
          job={{
            id: "",
            status: "applied",
            pipeline: [],
            currentStageId: null,
            company: "",
            title: submittedInput?.title ?? "",
            description: submittedInput?.description ?? "",
            matchVerdict: MOCK_RESULT.finalVerdict,
            requiredSkills: MOCK_RESULT.requiredSkills.map((s) => ({
              name: s.name,
              variant: "neutral",
            })),
            niceToHaveSkills: MOCK_RESULT.niceToHaveSkills.map((s) => ({
              name: s.name,
              variant: "neutral",
            })),
            contractType: MOCK_RESULT.contractType,
            salary: MOCK_RESULT.salary,
            benefits: MOCK_RESULT.benefits,
            fromJobMatch: true,
            fitScore: MOCK_RESULT.fitScore,
            createdAt: "",
            updatedAt: "",
            stageHistory: [],
          }}
        />
      </div>

      {!hasCompletedResumeAnalyzer && (
        <>
          {import.meta.env.DEV && (
            <button
              type="button"
              onClick={() => setHasCompletedResumeAnalyzer((v) => !v)}
              className="pointer-events-auto fixed top-4 left-4 z-[60] text-xs text-muted hover:text-primary transition-colors"
            >
              {t("jobMatch:gate.devBypass")}
            </button>
          )}
          <ConfirmationModal
            icon={<Lock size={32} className="text-muted" />}
            title={t("jobMatch:gate.title")}
            description={t("jobMatch:gate.description")}
            primaryButtonText={t("jobMatch:gate.primary")}
            secondaryButtonText={t("jobMatch:gate.secondary")}
            onConfirm={() => navigate("/resume")}
            onCancel={() => navigate("/")}
            areButtonsColumn
          />
        </>
      )}

      {addedToBoardOpen && (
        <ConfirmationModal
          icon={<CheckCircle size={32} className="text-teal" />}
          title={t("jobMatch:addedToBoard.title")}
          description={t("jobMatch:addedToBoard.description")}
          primaryButtonText={t("jobMatch:addedToBoard.primary")}
          secondaryButtonText={t("jobMatch:addedToBoard.secondary")}
          onConfirm={handleGoToBoard}
          onCancel={handleAddAnotherJob}
        />
      )}
    </div>
  );
}
