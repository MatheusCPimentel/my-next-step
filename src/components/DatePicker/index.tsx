import { useRef, useState, type ReactNode } from "react";
import { isAfter } from "date-fns";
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
  hasExplicitTime,
} from "@/lib/timezone";
import {
  toIsoNoonUTC,
  toYMD,
  todayYMD,
  ymdFromDate,
  useIsDesktop,
} from "./shared";

type DatePickerProps = {
  date: string;
  onChange: (iso: string) => void;
  children: ReactNode;
  disableFutureDates?: boolean;
  preserveTime?: boolean;
};

function buildIsoForNewYmd(
  newYmd: string,
  currentDate: string,
  preserveTime: boolean,
  tz: string,
): string {
  if (!preserveTime || !hasExplicitTime(currentDate)) {
    return toIsoNoonUTC(newYmd);
  }
  const parts = extractLocalParts(currentDate, tz);
  return composeIsoFromLocal(newYmd, parts.hour, parts.minute, tz);
}

export function DatePicker({
  date,
  onChange,
  children,
  disableFutureDates = false,
  preserveTime = false,
}: DatePickerProps) {
  const { t } = useT();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const ariaLabel = t("datePicker.openAria");
  const tz = getUserTimezone();

  const handleCalendarSelect = (day: Date | undefined) => {
    if (!day) return;
    const newYmd = ymdFromDate(day);
    onChange(buildIsoForNewYmd(newYmd, date, preserveTime, tz));
    setPopoverOpen(false);
  };

  const handleNativeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (!value) return;
    onChange(buildIsoForNewYmd(value, date, preserveTime, tz));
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
    // When preserving time, derive the highlighted day from the user's local
    // tz so negative-UTC offsets don't land on the previous day.
    const selectedYmd =
      preserveTime && hasExplicitTime(date)
        ? extractLocalParts(date, tz).ymd
        : toYMD(date);
    const selectedDate = new Date(`${selectedYmd}T12:00:00.000Z`);
    return (
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={ariaLabel}
            className="bg-transparent border-0 p-0 cursor-pointer text-left"
          >
            {children}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          {popoverOpen && (
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={handleCalendarSelect}
              disabled={(d) => disableFutureDates && isAfter(d, new Date())}
            />
          )}
        </PopoverContent>
      </Popover>
    );
  }

  const mobileMax = disableFutureDates ? todayYMD() : undefined;

  return (
    <>
      <button
        type="button"
        aria-label={ariaLabel}
        onClick={openNativePicker}
        className="bg-transparent border-0 p-0 cursor-pointer text-left"
      >
        {children}
      </button>
      <input
        ref={inputRef}
        type="date"
        value={toYMD(date)}
        onChange={handleNativeChange}
        max={mobileMax}
        tabIndex={-1}
        aria-hidden
        className="sr-only"
      />
    </>
  );
}
