import { useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/hooks";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";
import { pad2, useIsDesktop } from "@/components/DatePicker/shared";

type TimePickerProps = {
  date: string | null;
  onChange: (iso: string) => void;
  children: ReactNode;
  disabled?: boolean;
};

const NUMBER_INPUT_CLASS =
  "w-9 h-8 text-center text-[13px] rounded-md border border-border bg-transparent text-primary focus:outline-none focus:border-border-hover [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

type DesktopPopoverContentProps = {
  date: string | null;
  tz: string;
  onSave: (iso: string) => void;
  onCancel: () => void;
};

function DesktopPopoverContent({
  date,
  tz,
  onSave,
  onCancel,
}: DesktopPopoverContentProps) {
  const { t } = useT();
  const initialParts =
    date === null
      ? { ymd: null, hour: null, minute: null }
      : extractLocalParts(date, tz);
  const [hourStr, setHourStr] = useState<string>(
    initialParts.hour === null ? "" : pad2(initialParts.hour),
  );
  const [minuteStr, setMinuteStr] = useState<string>(
    initialParts.minute === null ? "" : pad2(initialParts.minute),
  );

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

  const handleSave = () => {
    if (date === null) return;
    const ymd = initialParts.ymd as string;
    const hNum = hourStr === "" ? NaN : Number(hourStr);
    const mNum = minuteStr === "" ? NaN : Number(minuteStr);
    const hour = Number.isFinite(hNum) ? hNum : null;
    const minute = Number.isFinite(mNum) ? mNum : null;
    if (hour === null || minute === null) {
      onSave(`${ymd}T12:00:00.000Z`);
      return;
    }
    onSave(composeIsoFromLocal(ymd, hour, minute, tz));
  };

  return (
    <div className="flex flex-col gap-3 p-3">
      <span className="text-[11px] uppercase tracking-wide font-bold text-muted">
        {t("timePicker.label")}
      </span>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <input
            type="number"
            min={0}
            max={23}
            value={hourStr}
            onChange={(e) => setHourStr(e.target.value)}
            onBlur={clampHour}
            aria-label={t("timePicker.hoursAria")}
            className={NUMBER_INPUT_CLASS}
          />
          <span className="text-muted">:</span>
          <input
            type="number"
            min={0}
            max={59}
            value={minuteStr}
            onChange={(e) => setMinuteStr(e.target.value)}
            onBlur={clampMinute}
            aria-label={t("timePicker.minutesAria")}
            className={NUMBER_INPUT_CLASS}
          />
          <button
            type="button"
            onClick={clearTime}
            aria-label={t("timePicker.clearAria")}
            className="p-1 bg-transparent border-0 cursor-pointer text-muted hover:text-primary transition-colors"
          >
            <X size={12} />
          </button>
        </div>
        {date === null ? (
          <span className="text-[11px] text-muted italic">
            {t("timePicker.pickDateFirst")}
          </span>
        ) : (
          <span className="text-[11px] text-muted italic">
            {t("timePicker.helper")}
          </span>
        )}
      </div>
      <div className="h-px w-full bg-border" />
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          {t("buttons.cancel")}
        </Button>
        <Button size="sm" onClick={handleSave} disabled={!date}>
          {t("buttons.save")}
        </Button>
      </div>
    </div>
  );
}

export function TimePicker({
  date,
  onChange,
  children,
  disabled = false,
}: TimePickerProps) {
  const { t } = useT();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ariaLabel = t("timePicker.openAria");
  const tz = getUserTimezone();

  const handleDesktopSave = (iso: string) => {
    onChange(iso);
    setPopoverOpen(false);
  };

  const handleDesktopCancel = () => {
    setPopoverOpen(false);
  };

  const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (date === null) return;
    const value = e.target.value;
    if (!value) return;
    const [hStr, mStr] = value.split(":");
    const hour = Number(hStr);
    const minute = Number(mStr);
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
    const { ymd } = extractLocalParts(date, tz);
    onChange(composeIsoFromLocal(ymd, hour, minute, tz));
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

  if (isDesktop) {
    return (
      <Popover
        open={popoverOpen}
        onOpenChange={(open) => {
          if (disabled) return;
          setPopoverOpen(open);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={ariaLabel}
            disabled={disabled}
            className="bg-transparent border-0 p-0 cursor-pointer text-left disabled:cursor-not-allowed"
          >
            {children}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          {popoverOpen && (
            <DesktopPopoverContent
              date={date}
              tz={tz}
              onSave={handleDesktopSave}
              onCancel={handleDesktopCancel}
            />
          )}
        </PopoverContent>
      </Popover>
    );
  }

  const mobileValue = (() => {
    if (date === null) return "00:00";
    const parts = extractLocalParts(date, tz);
    const h = parts.hour === null ? 0 : parts.hour;
    const m = parts.minute === null ? 0 : parts.minute;
    return `${pad2(h)}:${pad2(m)}`;
  })();

  return (
    <>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={disabled ? undefined : openNativePicker}
        disabled={disabled}
        className="bg-transparent border-0 p-0 cursor-pointer text-left disabled:cursor-not-allowed"
      >
        {children}
      </button>
      <input
        ref={inputRef}
        type="time"
        value={mobileValue}
        onChange={handleNativeChange}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
    </>
  );
}
