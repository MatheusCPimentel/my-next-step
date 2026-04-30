import { useCallback, useRef, useState } from "react";
import { FileText, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/hooks";

const MAX_SIZE_BYTES = 10 * 1024 * 1024;

type UploadError = "onlyPdf" | "tooLarge" | null;

function validateFile(file: File): UploadError {
  if (file.type !== "application/pdf") {
    return "onlyPdf";
  }
  if (file.size > MAX_SIZE_BYTES) {
    return "tooLarge";
  }
  return null;
}

interface UploadZoneProps {
  file: File | null;
  onFileSelected: (file: File) => void;
  onClearFile: () => void;
}

export function UploadZone({
  file,
  onFileSelected,
  onClearFile,
}: UploadZoneProps) {
  const { t } = useT("resumeAnalyzer");
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<UploadError>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const dropped = e.dataTransfer.files[0];
      if (!dropped) return;
      const validationError = validateFile(dropped);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      onFileSelected(dropped);
    },
    [onFileSelected],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0];
      if (!selected) return;
      const validationError = validateFile(selected);
      if (validationError) {
        setError(validationError);
        return;
      }
      setError(null);
      onFileSelected(selected);
    },
    [onFileSelected],
  );

  const handleClearFile = useCallback(() => {
    setError(null);
    onClearFile();
  }, [onClearFile]);

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={handleChange}
      />
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "w-full border-2 border-dashed rounded-xl flex items-center justify-center text-center transition-colors h-full min-h-[240px]",
          isDragging
            ? "border-purple bg-purple/10"
            : "border-border hover:border-purple/50",
        )}
      >
        {file ? (
          <div className="flex flex-col items-center gap-3 px-6">
            <FileText size={32} className="text-purple-mid" />
            <span className="text-sm font-medium text-primary truncate max-w-full">
              {file.name}
            </span>
            <button
              type="button"
              onClick={handleClearFile}
              aria-label={t("upload.removeAria")}
              className="text-xs text-muted hover:text-primary transition-colors inline-flex items-center gap-1"
            >
              <X size={14} />
              <span>{t("upload.removeLabel")}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 py-10">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="flex flex-col items-center gap-3"
            >
              <Upload size={32} className="text-purple-mid" />
              <span className="text-sm font-medium text-primary">
                {t("upload.cta")}
              </span>
              <span className="text-xs text-muted">{t("upload.hint")}</span>
            </button>
            {error && (
              <p role="alert" className="text-xs text-red-500">
                {t(`upload.errors.${error}`)}
              </p>
            )}
          </div>
        )}
      </div>
    </>
  );
}
