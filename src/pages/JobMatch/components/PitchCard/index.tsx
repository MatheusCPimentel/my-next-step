import { type RefObject } from "react";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useT } from "@/i18n/hooks";

interface PitchCardProps {
  show: boolean;
  pitchText: string;
  copied: boolean;
  onCopy: () => void;
  pitchRef: RefObject<HTMLDivElement | null>;
}

export function PitchCard({
  show,
  pitchText,
  copied,
  onCopy,
  pitchRef,
}: PitchCardProps) {
  const { t } = useT(["jobMatch"]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="pitch"
          ref={pitchRef}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="relative bg-overlay rounded-lg p-4 border-l-2 border-purple/40"
        >
          <span className="absolute top-2 left-3 text-4xl text-purple/40 font-serif leading-none">
            “
          </span>

          <button
            type="button"
            onClick={onCopy}
            aria-label={
              copied
                ? t("jobMatch:result.pitch.copiedAria")
                : t("jobMatch:result.pitch.copyAria")
            }
            className="absolute bottom-3 right-4 transition-colors"
          >
            {copied ? (
              <Check size={16} className="text-teal" />
            ) : (
              <Copy size={16} className="text-muted hover:text-primary" />
            )}
          </button>
          <p className="px-5 font-serif italic text-base text-primary leading-relaxed">
            {pitchText}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
