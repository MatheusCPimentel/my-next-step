import { Send } from "lucide-react";
import { useT } from "@/i18n/hooks";
import { ColorPicker } from "@/pages/LevelUp/components/ColorPicker";
import type { WeakPointCategory } from "@/pages/LevelUp/types";

interface AddCategoryRowProps {
  name: string;
  color: WeakPointCategory["color"];
  onNameChange: (name: string) => void;
  onColorChange: (color: WeakPointCategory["color"]) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function AddCategoryRow({
  name,
  color,
  onNameChange,
  onColorChange,
  onSubmit,
  onCancel,
}: AddCategoryRowProps) {
  const { t } = useT("levelUp");

  return (
    <div className="bg-surface rounded-lg p-3 md:p-4 flex items-center gap-2 md:gap-3 min-w-0">
      <ColorPicker
        value={color}
        onChange={onColorChange}
        ariaLabel={t("editCategory.colorAria")}
      />
      <input
        autoFocus
        value={name}
        onChange={(e) => onNameChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onSubmit();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        onBlur={() => {
          if (!name.trim()) {
            onCancel();
          }
        }}
        placeholder={t("addCategory.placeholder")}
        aria-label={t("editCategory.nameAria")}
        className="flex-1 min-w-0 bg-transparent outline-none text-sm text-primary border-b border-border-hover focus:border-purple px-0 py-1 placeholder:text-muted"
      />
      <button
        type="button"
        aria-label={t("addCategory.submitAria")}
        onMouseDown={(e) => e.preventDefault()}
        onClick={onSubmit}
        disabled={!name.trim()}
        className="shrink-0 flex items-center justify-center w-8 h-8 rounded text-muted hover:text-primary hover:bg-overlay disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        <Send size={14} />
      </button>
    </div>
  );
}
