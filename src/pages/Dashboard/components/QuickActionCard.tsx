import { Link } from "react-router-dom";
import type { LucideIcon } from "lucide-react";

export function QuickActionCard({
  label,
  description,
  path,
  icon: Icon,
}: {
  label: string;
  description: string;
  path: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      to={path}
      className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4 hover:border-border-hover transition-colors"
    >
      <div className="w-10 h-10 rounded-lg bg-purple/10 flex items-center justify-center text-purple">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm font-medium text-primary">{label}</p>
        <p className="text-sm text-secondary mt-1 leading-relaxed">
          {description}
        </p>
      </div>
    </Link>
  );
}
