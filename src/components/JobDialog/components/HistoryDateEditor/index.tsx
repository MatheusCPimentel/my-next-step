import { useEffect, useRef, useState } from "react";
import { format, isAfter } from "date-fns";
import { Pencil } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useT } from "@/i18n/hooks";

type HistoryDateEditorProps = {
  date: string;
  onChange: (iso: string) => void;
  triggerLabel?: string;
  disableFutureDates?: boolean;
};

function toIsoNoonUTCFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}T12:00:00.000Z`;
}

function toIsoNoonUTC(yyyyMmDd: string): string {
  return `${yyyyMmDd}T12:00:00.000Z`;
}

function toYMD(iso: string): string {
  const d = new Date(iso);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function todayYMD(): string {
  return toYMD(new Date().toISOString());
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return true;
    }
    return window.matchMedia("(min-width: 768px)").matches;
  });
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mq = window.matchMedia("(min-width: 768px)");
    const listener = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);
  return isDesktop;
}

export function HistoryDateEditor({
  date,
  onChange,
  triggerLabel,
  disableFutureDates = false,
}: HistoryDateEditorProps) {
  const { t } = useT();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const textTriggerClass =
    "text-xs text-purple-soft hover:text-purple-mid transition-colors bg-transparent border-0 p-0 cursor-pointer";

  const handlePick = (day: Date | undefined) => {
    if (day) {
      onChange(toIsoNoonUTCFromDate(day));
    }
    setPopoverOpen(false);
  };

  const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value) {
      onChange(toIsoNoonUTC(value));
    }
  };

  const openNativePicker = () => {
    const el = inputRef.current;
    if (!el) return;
    try {
      el.showPicker?.();
    } catch {
      el.focus();
    }
  };

  const formatted = format(new Date(date), "MMM d, yyyy");

  if (isDesktop) {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted">
        {!triggerLabel && <span>{formatted}</span>}
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            {triggerLabel ? (
              <button
                type="button"
                aria-label={t("jobDialog.historyDate.editAria")}
                className={textTriggerClass}
              >
                {triggerLabel}
              </button>
            ) : (
              <button
                type="button"
                aria-label={t("jobDialog.historyDate.editAria")}
                className="text-muted hover:text-primary transition-colors inline-flex items-center"
              >
                <Pencil size={12} />
              </button>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            <Calendar
              mode="single"
              selected={new Date(date)}
              onSelect={handlePick}
              disabled={(date) =>
                disableFutureDates && isAfter(date, new Date())
              }
            />
          </PopoverContent>
        </Popover>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted">
      {!triggerLabel && <span>{formatted}</span>}
      {triggerLabel ? (
        <button
          type="button"
          aria-label={t("jobDialog.historyDate.editAria")}
          onClick={openNativePicker}
          className={textTriggerClass}
        >
          {triggerLabel}
        </button>
      ) : (
        <button
          type="button"
          aria-label={t("jobDialog.historyDate.editAria")}
          onClick={openNativePicker}
          className="text-muted hover:text-primary transition-colors inline-flex items-center"
        >
          <Pencil size={12} />
        </button>
      )}
      <input
        ref={inputRef}
        type="date"
        value={toYMD(date)}
        onChange={handleNativeChange}
        max={disableFutureDates ? todayYMD() : undefined}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
    </span>
  );
}
