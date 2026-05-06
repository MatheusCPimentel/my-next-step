import { useState } from "react";
import type { UseFormReset } from "react-hook-form";
import type { Job } from "@/pages/Board/types";
import {
  defaultsFromJob,
  type FormValues,
  type Mode,
  type ViewState,
} from "./helpers";

interface UseJobDialogStateArgs {
  mode: Mode;
  open: boolean;
  initialView?: ViewState;
  job?: Job;
  reset: UseFormReset<FormValues>;
}

interface UseJobDialogStateResult {
  internalMode: Mode;
  setInternalMode: (next: Mode) => void;
  view: ViewState;
  setView: (next: ViewState) => void;
}

export function useJobDialogState(
  args: UseJobDialogStateArgs,
): UseJobDialogStateResult {
  const { mode, open, initialView, job, reset } = args;

  const [internalMode, setInternalMode] = useState<Mode>(mode);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevInternalMode, setPrevInternalMode] = useState<Mode>(mode);
  const [view, setView] = useState<ViewState>(initialView ?? "job");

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

  return {
    internalMode,
    setInternalMode,
    view,
    setView,
  };
}
