import { useEffect, useMemo, useState } from "react";
import { useT } from "@/i18n/hooks";

type Status = "idle" | "loading" | "done";

interface SubmittedInput {
  title: string;
  description: string;
  additionalContext: string;
}

interface StartArgs {
  title: string;
  description: string;
  additionalContext?: string;
}

interface UseJobMatchAnalysisResult {
  status: Status;
  loadingMessages: string[];
  submittedInput: SubmittedInput | null;
  start: (values: StartArgs) => void;
  reset: () => void;
}

export function useJobMatchAnalysis(): UseJobMatchAnalysisResult {
  const { t } = useT(["jobMatch"]);

  const [status, setStatus] = useState<Status>("idle");
  const [submittedInput, setSubmittedInput] = useState<SubmittedInput | null>(
    null,
  );

  const loadingMessages = useMemo(
    () => [
      t("jobMatch:loading.analyzingJob"),
      t("jobMatch:loading.identifyingSkills"),
      t("jobMatch:loading.comparingProfile"),
      t("jobMatch:loading.scoringEnvironment"),
      t("jobMatch:loading.generatingVerdict"),
    ],
    [t],
  );

  useEffect(() => {
    if (status !== "loading") return;
    const id = setTimeout(() => setStatus("done"), 7500);
    return () => clearTimeout(id);
  }, [status]);

  const start = (values: StartArgs) => {
    setSubmittedInput({
      title: values.title,
      description: values.description,
      additionalContext: values.additionalContext ?? "",
    });
    setStatus("loading");
  };

  const reset = () => {
    setSubmittedInput(null);
    setStatus("idle");
  };

  return {
    status,
    loadingMessages,
    submittedInput,
    start,
    reset,
  };
}
