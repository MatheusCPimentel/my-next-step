import { useRef, useState, type ReactNode } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useT } from "@/i18n/hooks";
import {
  composeIsoFromLocal,
  extractLocalParts,
  getUserTimezone,
} from "@/lib/timezone";
import { pad2, useIsDesktop } from "@/components/DatePicker/shared";
import { DesktopPopoverContent } from "./DesktopPopoverContent";

type TimePickerProps = {
  date: string | null;
  onChange: (iso: string) => void;
  children: ReactNode;
  disabled?: boolean;
};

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
