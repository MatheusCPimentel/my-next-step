import {
  AVAILABLE_COLORS,
  COLOR_DOT,
} from "@/pages/LevelUp/components/_shared/colorMap";
import type { WeakPointCategory } from "@/pages/LevelUp/types";

interface ColorPickerProps {
  value: WeakPointCategory["color"];
  onChange: (color: WeakPointCategory["color"]) => void;
  ariaLabel: string;
}

export function ColorPicker({ value, onChange, ariaLabel }: ColorPickerProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="flex items-center gap-1 shrink-0"
    >
      {AVAILABLE_COLORS.map((color) => {
        const isActive = color === value;
        return (
          <button
            key={color}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onChange(color)}
            aria-label={color}
            aria-pressed={isActive}
            className={`w-3 h-3 rounded-full ${COLOR_DOT[color]} transition-transform hover:scale-110 cursor-pointer ${
              isActive
                ? "ring-2 ring-offset-1 ring-offset-surface ring-primary/40"
                : ""
            }`}
          />
        );
      })}
    </div>
  );
}
