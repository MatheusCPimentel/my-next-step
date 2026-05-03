import { useEffect, useRef, useState, type ReactNode } from "react";
import { format, isAfter } from "date-fns";
import { Pencil } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { useT } from "@/i18n/hooks";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";

type HistoryDateEditorProps = {
  date: string;
  onChange: (iso: string) => void;
  children?: ReactNode;
  disableFutureDates?: boolean;
  withTime?: boolean;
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

function ymdFromDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function todayLocalDateTimeMax(): string {
  const now = new Date();
  return `${ymdFromDate(now)}T${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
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

type DateTimePopoverBodyProps = {
  date: string;
  disableFutureDates: boolean;
  tz: string;
  onCommit: (iso: string) => void;
  registerCommitOnClose: (fn: (() => void) | null) => void;
};

function DateTimePopoverBody({
  date,
  disableFutureDates,
  tz,
  onCommit,
  registerCommitOnClose,
}: DateTimePopoverBodyProps) {
  const { t } = useT();
  const initialParts = extractLocalParts(date, tz);
  const [hourStr, setHourStr] = useState<string>(
    initialParts.hour === null ? "" : pad2(initialParts.hour),
  );
  const [minuteStr, setMinuteStr] = useState<string>(
    initialParts.minute === null ? "" : pad2(initialParts.minute),
  );
  const initialHourRef = useRef<number | null>(initialParts.hour);
  const initialMinuteRef = useRef<number | null>(initialParts.minute);

  const parseInputs = (): { hour: number | null; minute: number | null } => {
    const hNum = hourStr === "" ? NaN : Number(hourStr);
    const mNum = minuteStr === "" ? NaN : Number(minuteStr);
    const hour = Number.isFinite(hNum) ? hNum : null;
    const minute = Number.isFinite(mNum) ? mNum : null;
    if (hour === null || minute === null) return { hour: null, minute: null };
    return { hour, minute };
  };

  useEffect(() => {
    const fn = () => {
      const { hour, minute } = parseInputs();
      const sameAsInitial =
        hour === initialHourRef.current && minute === initialMinuteRef.current;
      if (sameAsInitial) return;
      const ymd = extractLocalParts(date, tz).ymd;
      onCommit(composeIsoFromLocal(ymd, hour, minute, tz));
    };
    registerCommitOnClose(fn);
    return () => registerCommitOnClose(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hourStr, minuteStr, date, tz]);

  const handlePick = (day: Date | undefined) => {
    if (!day) return;
    const ymd = ymdFromDate(day);
    const { hour, minute } = parseInputs();
    onCommit(composeIsoFromLocal(ymd, hour, minute, tz));
  };

  const clampHour = () => {
    if (hourStr === "") return;
    const n = Number(hourStr);
    if (!Number.isFinite(n) || n < 0) {
      setHourStr("");
      return;
    }
    const clamped = Math.min(23, Math.floor(n));
    setHourStr(pad2(clamped));
  };

  const clampMinute = () => {
    if (minuteStr === "") return;
    const n = Number(minuteStr);
    if (!Number.isFinite(n) || n < 0) {
      setMinuteStr("");
      return;
    }
    const clamped = Math.min(59, Math.floor(n));
    setMinuteStr(pad2(clamped));
  };

  const clearTime = () => {
    setHourStr("");
    setMinuteStr("");
  };

  return (
    <>
      <Calendar
        mode="single"
        selected={new Date(date)}
        onSelect={handlePick}
        disabled={(d) => disableFutureDates && isAfter(d, new Date())}
      />
      <div className="border-t border-border p-3 flex flex-col gap-2">
        <div className="text-[11px] uppercase tracking-wide font-bold text-muted">
          {t("jobDialog.historyDate.timeLabel")}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={23}
            value={hourStr}
            onChange={(e) => setHourStr(e.target.value)}
            onBlur={clampHour}
            aria-label={t("jobDialog.historyDate.hoursAria")}
            className="w-[50px] h-8 text-center text-sm rounded border border-border bg-overlay text-primary outline-none focus-visible:border-purple"
          />
          <span className="text-muted">:</span>
          <input
            type="number"
            min={0}
            max={59}
            value={minuteStr}
            onChange={(e) => setMinuteStr(e.target.value)}
            onBlur={clampMinute}
            aria-label={t("jobDialog.historyDate.minutesAria")}
            className="w-[50px] h-8 text-center text-sm rounded border border-border bg-overlay text-primary outline-none focus-visible:border-purple"
          />
          <button
            type="button"
            onClick={clearTime}
            className="ml-auto text-xs text-muted hover:text-primary transition-colors"
          >
            {t("jobDialog.historyDate.clearTime")}
          </button>
        </div>
      </div>
    </>
  );
}

export function HistoryDateEditor({
  date,
  onChange,
  children,
  disableFutureDates = false,
  withTime = false,
}: HistoryDateEditorProps) {
  const { t } = useT();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ariaLabel = t("jobDialog.historyDate.editAria");
  const tz = getUserTimezone();
  const commitOnCloseRef = useRef<(() => void) | null>(null);
  const justCommittedRef = useRef(false);

  const handlePick = (day: Date | undefined) => {
    if (day) {
      onChange(toIsoNoonUTCFromDate(day));
    }
    setPopoverOpen(false);
  };

  const handleDesktopCommit = (iso: string) => {
    justCommittedRef.current = true;
    onChange(iso);
    setPopoverOpen(false);
  };

  const handleDesktopOpenChange = (open: boolean) => {
    if (!open && withTime) {
      if (!justCommittedRef.current) {
        commitOnCloseRef.current?.();
      }
      justCommittedRef.current = false;
    }
    setPopoverOpen(open);
  };

  const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value) return;
    if (withTime) {
      const [ymd, time] = value.split("T");
      if (!ymd || !time) return;
      const [hStr, mStr] = time.split(":");
      const hour = Number(hStr);
      const minute = Number(mStr);
      if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
      onChange(composeIsoFromLocal(ymd, hour, minute, tz));
    } else {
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
  const hasCustomTrigger = children !== undefined;

  if (isDesktop) {
    return (
      <span className="inline-flex items-center gap-2 text-sm text-muted">
        {!hasCustomTrigger && <span>{formatted}</span>}
        <Popover open={popoverOpen} onOpenChange={handleDesktopOpenChange}>
          <PopoverTrigger asChild>
            {hasCustomTrigger ? (
              <button
                type="button"
                aria-label={ariaLabel}
                className="bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                {children}
              </button>
            ) : (
              <button
                type="button"
                aria-label={ariaLabel}
                className="text-muted hover:text-primary transition-colors inline-flex items-center"
              >
                <Pencil size={12} />
              </button>
            )}
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="end">
            {withTime ? (
              <DateTimePopoverBody
                date={date}
                disableFutureDates={disableFutureDates}
                tz={tz}
                onCommit={handleDesktopCommit}
                registerCommitOnClose={(fn) => {
                  commitOnCloseRef.current = fn;
                }}
              />
            ) : (
              <Calendar
                mode="single"
                selected={new Date(date)}
                onSelect={handlePick}
                disabled={(date) =>
                  disableFutureDates && isAfter(date, new Date())
                }
              />
            )}
          </PopoverContent>
        </Popover>
      </span>
    );
  }

  const mobileInputType = withTime ? "datetime-local" : "date";
  const mobileValue = (() => {
    if (!withTime) return toYMD(date);
    const parts = extractLocalParts(date, tz);
    const h = parts.hour === null ? 0 : parts.hour;
    const m = parts.minute === null ? 0 : parts.minute;
    return `${parts.ymd}T${pad2(h)}:${pad2(m)}`;
  })();
  const mobileMax = (() => {
    if (!disableFutureDates) return undefined;
    return withTime ? todayLocalDateTimeMax() : todayYMD();
  })();

  return (
    <span className="inline-flex items-center gap-2 text-sm text-muted">
      {!hasCustomTrigger && <span>{formatted}</span>}
      {hasCustomTrigger ? (
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={openNativePicker}
          className="bg-transparent border-0 p-0 cursor-pointer text-left"
        >
          {children}
        </button>
      ) : (
        <button
          type="button"
          aria-label={ariaLabel}
          onClick={openNativePicker}
          className="text-muted hover:text-primary transition-colors inline-flex items-center"
        >
          <Pencil size={12} />
        </button>
      )}
      <input
        ref={inputRef}
        type={mobileInputType}
        value={mobileValue}
        onChange={handleNativeChange}
        max={mobileMax}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
    </span>
  );
}
