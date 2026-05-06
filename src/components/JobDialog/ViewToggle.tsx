import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export interface ViewSegment<T extends string> {
  value: T;
  label: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function ViewToggle<T extends string>({
  active,
  onChange,
  segments,
}: {
  active: T;
  onChange: (next: T) => void;
  segments: ViewSegment<T>[];
}) {
  return (
    <div
      role="tablist"
      className="inline-flex items-center bg-overlay border border-border rounded-full p-0.5 text-[10px] sm:text-xs font-medium w-fit max-w-full overflow-x-auto"
    >
      {segments.map((seg) => {
        const isActive = active === seg.value;
        const baseClass = `px-3 py-1 rounded-full transition-colors whitespace-nowrap ${
          isActive
            ? "bg-purple text-primary"
            : seg.disabled
              ? "text-muted/60 cursor-not-allowed"
              : "text-muted hover:text-secondary"
        }`;
        if (seg.disabled && seg.disabledReason) {
          return (
            <Tooltip key={seg.value}>
              <TooltipTrigger asChild>
                <span
                  role="tab"
                  aria-selected={isActive}
                  aria-disabled
                  tabIndex={0}
                  className={`${baseClass} inline-flex items-center`}
                >
                  {seg.label}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-[220px] text-center">
                <p>{seg.disabledReason}</p>
              </TooltipContent>
            </Tooltip>
          );
        }
        return (
          <button
            key={seg.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(seg.value)}
            className={baseClass}
          >
            {seg.label}
          </button>
        );
      })}
    </div>
  );
}
