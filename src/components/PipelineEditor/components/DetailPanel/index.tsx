import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { format } from "date-fns";
import {
  Calendar,
  Check,
  Clock,
  Pencil,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/DatePicker";
import { TimePicker } from "@/components/TimePicker";
import { useT } from "@/i18n/hooks";
import { cn } from "@/lib/utils";
import { getDateLocale } from "@/lib/dateLocale";
import { hasExplicitTime } from "@/lib/timezone";
import type { PipelineStage } from "@/pages/Board/types";
import {
  LABEL_CLASS,
  NOTES_MAX,
  type StageState,
  type TFunction,
} from "../../helpers";

interface DetailPanelProps {
  stage: PipelineStage;
  state: StageState;
  canReopen: boolean;
  onMarkComplete: () => void;
  onReopen: () => void;
  onRename: (name: string) => void;
  onEditCompletedAt: (iso: string) => void;
  onEditStartedAt: (iso: string) => void;
  onEditNotes: (notes: string) => void;
  onDelete: () => void;
}

export function DetailPanel({
  stage,
  state,
  canReopen,
  onMarkComplete,
  onReopen,
  onRename,
  onEditCompletedAt,
  onEditStartedAt,
  onEditNotes,
  onDelete,
}: DetailPanelProps) {
  const { t } = useT(["common", "board"]);

  return (
    <div className="bg-overlay rounded-lg p-4 flex flex-col gap-3 w-full min-w-0">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <StatusBadge
          state={state}
          passedLabel={t("board:jobView.pipeline.passedBadge")}
          currentLabel={t("board:jobView.pipeline.currentStageBadge")}
          upcomingLabel={t("board:jobView.pipeline.upcomingBadge")}
        />
        <div className="flex items-center gap-2">
          {state === "current" && (
            <>
              <Button
                type="button"
                size="sm"
                onClick={onMarkComplete}
                className="hidden md:inline-flex"
              >
                {t("board:jobView.pipeline.markComplete")}
              </Button>
              <button
                type="button"
                onClick={onMarkComplete}
                aria-label={t("board:jobView.pipeline.markComplete")}
                className="inline-flex md:hidden items-center justify-center rounded-md p-1 bg-transparent border-0 text-muted hover:text-purple-soft transition-colors cursor-pointer"
              >
                <Check size={16} />
              </button>
            </>
          )}
          {state === "passed" && canReopen && (
            <>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={onReopen}
                className="hidden md:inline-flex"
              >
                {t("board:jobView.pipeline.reopen")}
              </Button>
              <button
                type="button"
                onClick={onReopen}
                aria-label={t("board:jobView.pipeline.reopenAria")}
                className="inline-flex md:hidden items-center justify-center rounded-md p-1 bg-transparent border-0 text-muted hover:text-purple-soft transition-colors cursor-pointer"
              >
                <RotateCcw size={16} />
              </button>
            </>
          )}
          <DeleteButton
            ariaLabel={t("board:jobView.pipeline.deleteStageAria")}
            onConfirm={onDelete}
          />
        </div>
      </div>
      <EditableStageName
        name={stage.name}
        onRename={onRename}
        editAria={t("board:jobView.pipeline.editNameAria")}
      />
      {state !== "upcoming" && (
        <StageDateRow
          stage={stage}
          state={state}
          onEditCompletedAt={onEditCompletedAt}
          onEditStartedAt={onEditStartedAt}
          t={t}
        />
      )}
      <NotesField
        stageId={stage.id}
        initialValue={stage.notes ?? ""}
        placeholder={t("board:jobView.pipeline.addNotes")}
        notesPlaceholder={t("board:jobView.pipeline.notesPlaceholder")}
        saveLabel={t("buttons.save")}
        cancelLabel={t("buttons.cancel")}
        onSave={onEditNotes}
      />
    </div>
  );
}

function StatusBadge({
  state,
  passedLabel,
  currentLabel,
  upcomingLabel,
}: {
  state: StageState;
  passedLabel: string;
  currentLabel: string;
  upcomingLabel: string;
}) {
  if (state === "passed") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-teal/15 text-teal",
          LABEL_CLASS,
        )}
      >
        <Check size={12} />
        {passedLabel}
      </span>
    );
  }
  if (state === "current") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-purple/15 text-purple-soft",
          LABEL_CLASS,
        )}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-purple animate-pulse" />
        {currentLabel}
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted/15 text-muted",
        LABEL_CLASS,
      )}
    >
      {upcomingLabel}
    </span>
  );
}

function StageDateRow({
  stage,
  state,
  onEditCompletedAt,
  onEditStartedAt,
  t,
}: {
  stage: PipelineStage;
  state: StageState;
  onEditCompletedAt: (iso: string) => void;
  onEditStartedAt: (iso: string) => void;
  t: TFunction;
}) {
  if (state === "upcoming") return null;

  const rowClass = "inline-flex items-center gap-1.5 text-sm text-muted";
  const labelClass = "text-muted";
  const dateTriggerClass =
    "text-primary border-b border-dashed border-current cursor-pointer hover:text-primary";
  const timeTriggerClass =
    "text-primary border-b border-dashed border-current cursor-pointer hover:text-primary";
  const timePlaceholderClass =
    "text-muted border-b border-dashed border-current cursor-pointer hover:text-primary";

  if (state === "passed" && stage.completedAt) {
    return (
      <span className={rowClass}>
        <Calendar size={14} className="flex-shrink-0 text-muted" />
        <span className={labelClass}>
          {t("board:jobView.pipeline.completedOnLabel")}
        </span>
        <DatePicker
          date={stage.completedAt}
          onChange={onEditCompletedAt}
          disableFutureDates
        >
          <span className={dateTriggerClass}>
            {format(new Date(stage.completedAt), "PPP", {
              locale: getDateLocale(),
            })}
          </span>
        </DatePicker>
      </span>
    );
  }

  if (state === "current") {
    if (stage.startedAt) {
      const startedDate = new Date(stage.startedAt);
      const isFuture = startedDate.getTime() > Date.now();
      const labelKey = isFuture
        ? "board:jobView.pipeline.scheduledForLabel"
        : "board:jobView.pipeline.startedOnLabel";
      const showTime = hasExplicitTime(stage.startedAt);
      const formattedDate = format(startedDate, "PPP", {
        locale: getDateLocale(),
      });
      const formattedTime = showTime
        ? format(startedDate, "HH:mm", { locale: getDateLocale() })
        : null;
      const atSeparator = t("board:jobView.pipeline.dateTimeAtSeparator");
      const dateTrigger = (
        <DatePicker
          date={stage.startedAt}
          onChange={onEditStartedAt}
          preserveTime
        >
          <span className={dateTriggerClass}>{formattedDate}</span>
        </DatePicker>
      );
      const timeTrigger = (
        <TimePicker date={stage.startedAt} onChange={onEditStartedAt}>
          <span
            className={formattedTime ? timeTriggerClass : timePlaceholderClass}
          >
            {formattedTime ?? "--:--"}
          </span>
        </TimePicker>
      );
      return (
        <>
          <div className="flex flex-col gap-1.5 md:hidden">
            <span className={rowClass}>
              <Calendar size={14} className="flex-shrink-0 text-muted" />
              <span className={labelClass}>{t(labelKey)}</span>
              {dateTrigger}
            </span>
            <span className={rowClass}>
              <Clock size={14} className="flex-shrink-0 text-muted" />
              <span className={labelClass}>{atSeparator}</span>
              {timeTrigger}
            </span>
          </div>
          <span className={cn(rowClass, "hidden md:inline-flex")}>
            <Calendar size={14} className="flex-shrink-0 text-muted" />
            <span className={labelClass}>{t(labelKey)}</span>
            {dateTrigger}
            <span className={labelClass}>{atSeparator}</span>
            {timeTrigger}
          </span>
        </>
      );
    }
    return (
      <span className={rowClass}>
        <Calendar size={14} className="flex-shrink-0 text-muted" />
        <DatePicker
          date={new Date().toISOString()}
          onChange={onEditStartedAt}
        >
          <span
            className={cn(
              "italic text-muted border-b border-dashed border-current cursor-pointer hover:text-primary",
            )}
          >
            {t("board:jobView.pipeline.noDateSet")}
          </span>
        </DatePicker>
      </span>
    );
  }

  return null;
}

function EditableStageName({
  name,
  onRename,
  editAria,
}: {
  name: string;
  onRename: (name: string) => void;
  editAria: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(name);

  useEffect(() => {
    if (!editing) setDraft(name);
  }, [name, editing]);

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== name) {
      onRename(trimmed);
    }
    setEditing(false);
  };

  const cancel = () => {
    setDraft(name);
    setEditing(false);
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <Input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={handleKey}
        aria-label={editAria}
        className="text-xl h-auto py-1"
      />
    );
  }
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setEditing(true)}
        className="bg-transparent border-0 p-0 cursor-text text-left text-xl font-medium text-primary hover:text-secondary transition-colors"
      >
        {name}
      </button>
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label={editAria}
        className="text-muted hover:text-primary transition-colors bg-transparent border-0 p-0.5 cursor-pointer"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
}

function NotesField({
  stageId,
  initialValue,
  placeholder,
  notesPlaceholder,
  saveLabel,
  cancelLabel,
  onSave,
}: {
  stageId: string;
  initialValue: string;
  placeholder: string;
  notesPlaceholder: string;
  saveLabel: string;
  cancelLabel: string;
  onSave: (notes: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(initialValue);
  const lastStageIdRef = useRef(stageId);

  useEffect(() => {
    if (lastStageIdRef.current !== stageId) {
      lastStageIdRef.current = stageId;
      setEditing(false);
      setDraft(initialValue);
    }
  }, [stageId, initialValue]);

  const overLimit = draft.length > NOTES_MAX;

  const save = () => {
    if (overLimit) return;
    if (draft !== initialValue) onSave(draft);
    setEditing(false);
  };

  const cancel = () => {
    setDraft(initialValue);
    setEditing(false);
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      save();
    } else if (e.key === "Escape") {
      e.preventDefault();
      cancel();
    }
  };

  if (editing) {
    return (
      <div className="flex flex-col gap-2 min-w-0">
        <Textarea
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKey}
          placeholder={notesPlaceholder}
          maxLength={NOTES_MAX}
          className="bg-background border border-border focus-within:border-border-hover rounded-md min-h-[120px]"
        />
        <div className="flex items-center gap-2">
          <Button type="button" size="sm" onClick={save} disabled={overLimit}>
            {saveLabel}
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={cancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    );
  }

  const isEmpty = initialValue.trim().length === 0;
  const startEditing = () => {
    setDraft(initialValue);
    setEditing(true);
  };
  return (
    <button
      type="button"
      onClick={startEditing}
      className={cn(
        "text-left bg-transparent border-0 cursor-pointer w-fit text-sm whitespace-pre-wrap rounded-md -mx-2 px-2 py-1.5 transition-colors",
        isEmpty
          ? "text-muted italic hover:text-secondary"
          : "text-secondary hover:text-primary",
      )}
    >
      {isEmpty ? placeholder : initialValue}
    </button>
  );
}

function DeleteButton({
  ariaLabel,
  onConfirm,
}: {
  ariaLabel: string;
  onConfirm: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleClick = () => {
    if (!confirming) {
      setConfirming(true);
      timeoutRef.current = setTimeout(() => {
        setConfirming(false);
        timeoutRef.current = null;
      }, 3000);
      return;
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setConfirming(false);
    onConfirm();
  };

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleClick}
        aria-label={ariaLabel}
        className={cn(
          "inline-flex items-center justify-center rounded-md transition-colors bg-transparent cursor-pointer",
          confirming
            ? "text-coral border border-coral p-1"
            : "text-muted hover:text-coral border-0 p-1",
        )}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
