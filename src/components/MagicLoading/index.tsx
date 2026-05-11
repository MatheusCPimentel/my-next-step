import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Shimmer } from "@/components/Shimmer";

interface MagicLoadingProps {
  messages: string[];
  subtitle?: string;
  minHeight?: number | string;
}

const toSize = (value: number | string) =>
  typeof value === "number" ? `${value}px` : value;

export function MagicLoading({
  messages,
  subtitle,
  minHeight = 480,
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

  return (
    <div className="relative w-full" style={{ minHeight: toSize(minHeight) }}>
      <div
        aria-hidden="true"
        className="absolute inset-0 flex flex-col gap-4 pointer-events-none"
        style={{ filter: "blur(9px)", opacity: 0.6 }}
      >
        <Shimmer height={120} />
        <div className="grid grid-cols-2 gap-4">
          <Shimmer height={140} />
          <Shimmer height={140} />
        </div>
        <Shimmer height={96} />
        <Shimmer height={64} />
      </div>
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
