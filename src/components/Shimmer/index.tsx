import { cn } from "@/lib/utils";

type Rounded = "sm" | "md" | "lg" | "full" | "none";

interface ShimmerProps {
  width?: number | string;
  height: number | string;
  rounded?: Rounded;
  className?: string;
}

const ROUNDED_CLASS: Record<Rounded, string> = {
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
  none: "rounded-none",
};

const toSize = (value: number | string) =>
  typeof value === "number" ? `${value}px` : value;

export function Shimmer({
  width = "100%",
  height,
  rounded = "lg",
  className,
}: ShimmerProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-overlay",
        ROUNDED_CLASS[rounded],
        className,
      )}
      style={{ width: toSize(width), height: toSize(height) }}
    >
      <span
        className="absolute inset-0 bg-gradient-to-r from-transparent via-purple/10 to-transparent"
        style={{ animation: "shimmer 2s linear infinite" }}
      />
    </div>
  );
}
