import type React from "react";
import { SectionLabel } from "@/components/SectionLabel";

export function ViewCard({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-2">
      <SectionLabel tone="muted">{label}</SectionLabel>
      {children}
    </div>
  );
}
