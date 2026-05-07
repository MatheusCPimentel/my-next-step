import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type AIVerdictCardProps = {
  title: string;
  verdict: string;
  action?: ReactNode;
  className?: string;
};

export function AIVerdictCard({
  title,
  verdict,
  action,
  className,
}: AIVerdictCardProps) {
  return (
    <section
      className={cn(
        "border border-purple/20 rounded-xl p-5",
        action && "flex flex-col md:flex-row md:items-center gap-4",
        className,
      )}
      style={{
        background:
          "linear-gradient(180deg, rgba(83,74,183,0.15) 0%, transparent 100%)",
      }}
    >
      <div className={action ? "flex-1" : undefined}>
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-purple-mid" />
          <h2 className="text-sm font-medium text-primary">{title}</h2>
        </div>
        <p className="text-sm text-secondary mt-2 leading-relaxed">{verdict}</p>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </section>
  );
}
