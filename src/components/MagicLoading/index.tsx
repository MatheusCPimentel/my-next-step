import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Shimmer } from "@/components/Shimmer";

interface MagicLoadingProps {
  messages: string[];
  subtitle?: string;
  minHeight?: number | string;
  variant?: "full" | "compact";
}

const toSize = (value: number | string) =>
  typeof value === "number" ? `${value}px` : value;

export function MagicLoading({
  messages,
  subtitle,
  minHeight = 480,
  variant = "full",
}: MagicLoadingProps) {
  const messageCount = messages.length;
  const [index, setIndex] = useState(0);
  const [prevCount, setPrevCount] = useState(messageCount);

  if (prevCount !== messageCount) {
    setPrevCount(messageCount);
    setIndex(0);
  }

  useEffect(() => {
    if (messageCount <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % messageCount);
    }, 1500);
    return () => clearInterval(id);
  }, [messageCount]);

  const isFull = variant === "full";

  return (
    <div
      className={isFull ? "relative w-full flex-1" : "relative w-full"}
      style={{ minHeight: toSize(minHeight) }}
    >
      {isFull ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col gap-4 pointer-events-none"
          style={{ filter: "blur(9px)", opacity: 0.6 }}
        >
          <div className="shrink-0">
            <Shimmer height={120} />
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0">
            <Shimmer height={160} />
            <Shimmer height={160} />
          </div>
          <div className="shrink-0">
            <Shimmer height={100} />
          </div>
          <div className="grid grid-cols-2 gap-4 shrink-0">
            <Shimmer height={200} />
            <Shimmer height={200} />
          </div>
          <div className="flex-1 min-h-[80px] flex">
            <Shimmer height="100%" />
          </div>
        </div>
      ) : null}
      <div
        role="status"
        aria-live="polite"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-surface rounded-xl px-7 py-5 flex items-center gap-3 border border-purple-soft/25"
        style={{
          borderWidth: "0.5px",
          boxShadow: "0 8px 28px rgba(0,0,0,0.35)",
        }}
      >
        <div className="relative w-8 h-8 rounded-full bg-purple/15 flex items-center justify-center animate-pulse">
          <Sparkles aria-hidden="true" size={18} className="text-purple-soft" />
        </div>
        <div className="flex flex-col">
          <span className="text-[15px] text-primary font-medium">
            {messages[index]}
          </span>
          {subtitle ? (
            <span className="text-xs text-muted">{subtitle}</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
