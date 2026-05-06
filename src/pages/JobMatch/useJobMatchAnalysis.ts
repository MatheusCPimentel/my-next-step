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
  loadingMessageIndex: number;
  loadingMessage: string;
  submittedInput: SubmittedInput | null;
  start: (values: StartArgs) => void;
  reset: () => void;
}

export function useJobMatchAnalysis(): UseJobMatchAnalysisResult {
  const { t } = useT(["jobMatch"]);

  const [status, setStatus] = useState<Status>("idle");
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [submittedInput, setSubmittedInput] = useState<SubmittedInput | null>(
    null,
  );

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
    loadingMessageIndex,
    loadingMessage: loadingMessages[loadingMessageIndex],
    submittedInput,
    start,
    reset,
  };
}
