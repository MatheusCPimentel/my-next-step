import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  useSortable,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Inbox, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { JobCard } from "@/pages/Board/components/JobCard";
import type { Column, Job } from "@/pages/Board/types";
import { useT } from "@/i18n/hooks";

interface BoardColumnProps {
  column: Column;
  jobs: Job[];
  onRename: (id: string, label: string) => void;
  onDelete: (id: string) => void;
  onJobClick?: (job: Job) => void;
}

function BoardColumnComponent({
  column,
  jobs,
  onRename,
  onDelete,
  onJobClick,
}: BoardColumnProps) {
  const { t } = useT(["board", "common"]);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(column.label);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: column.id,
    data: { type: "column", columnId: column.id },
    disabled: column.locked,
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", columnId: column.id },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  useLayoutEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commitRename = () => {
    const trimmed = draft.trim();
    if (trimmed) {
      onRename(column.id, trimmed);
    } else {
      setDraft(column.label);
    }
    setEditing(false);
  };

  const cancelRename = () => {
    setDraft(column.label);
    setEditing(false);
  };

  const handleTrashClick = () => {
    if (jobs.length > 0) {
      setBlockDialogOpen(true);
    } else {
      setDeleteDialogOpen(true);
    }
  };

  const jobIds = useMemo(() => jobs.map((j) => j.id), [jobs]);

  const headerDragDisabled = column.locked || editing;

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="relative flex-1 min-w-(--board-col-width) h-full min-h-0 bg-surface rounded-xl p-3 flex flex-col gap-3"
      >
        <div
          className={`group/header flex items-center gap-2 px-1 py-1 relative ${
            headerDragDisabled
              ? ""
              : "cursor-grab active:cursor-grabbing touch-none"
          }`}
          {...(headerDragDisabled ? {} : attributes)}
          {...(headerDragDisabled ? {} : listeners)}
        >
          {editing ? (
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              placeholder={t("board:column.insertNamePlaceholder")}
              className="flex-1 min-w-0 bg-transparent text-xs font-medium uppercase tracking-wide text-primary outline-none border-b border-border-hover focus:border-purple px-0 py-0.5 placeholder:text-muted placeholder:normal-case placeholder:tracking-normal"
            />
          ) : (
            <span
              className={`flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted select-none w-fit`}
            >
              {column.label}
              {!column.locked && (
                <button
                  type="button"
                  aria-label={t("board:column.renameAria")}
                  onClick={(e) => {
                    e.stopPropagation();
                    setDraft(column.label);
                    setEditing(true);
                  }}
                  className="hidden md:inline-flex items-center justify-center md:opacity-0 md:group-hover/header:opacity-100 transition-opacity text-muted hover:text-primary cursor-pointer"
                >
                  <Pencil size={10} />
                </button>
              )}
            </span>
          )}
          <div className="ml-auto w-5 h-5 shrink-0 flex items-center justify-center">
            {column.locked || editing ? (
              <span className="w-full h-full rounded-full bg-overlay flex items-center justify-center text-xs text-muted tabular-nums">
                {jobs.length}
              </span>
            ) : (
              <>
                <span className="w-full h-full rounded-full bg-overlay flex items-center justify-center text-xs text-muted tabular-nums group-hover/header:hidden">
                  {jobs.length}
                </span>
                <button
                  type="button"
                  aria-label={t("board:column.deleteAria")}
                  onClick={handleTrashClick}
                  className="hidden group-hover/header:flex w-full h-full items-center justify-center text-muted hover:text-primary"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
          {!column.locked && !editing && (
            <div className="md:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label={t("board:column.moreOptionsAria")}
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex items-center justify-center w-6 h-6 rounded text-muted hover:text-primary"
                  >
                    <MoreVertical size={14} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    onSelect={() => {
                      setDraft(column.label);
                      setEditing(true);
                    }}
                  >
                    {t("board:column.renameLabel")}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleTrashClick}>
                    {t("board:column.deleteLabel")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>

        <SortableContext items={jobIds} strategy={verticalListSortingStrategy}>
          <div
            ref={setDroppableRef}
            className={`flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 rounded-lg transition-colors ${
              isOver ? "bg-overlay/40" : ""
            }`}
          >
            {jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onClick={onJobClick ? () => onJobClick(job) : undefined}
              />
            ))}
            {jobs.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 py-10 text-center">
                <Inbox size={28} className="text-muted" />
                <span className="text-sm text-secondary">
                  {t("board:column.emptyTitle")}
                </span>
                {column.id === "applied" && (
                  <span className="text-xs text-muted">
                    {t("board:column.emptyAppliedHint")}
                  </span>
                )}
              </div>
            )}
          </div>
        </SortableContext>
      </div>

      <Dialog open={blockDialogOpen} onOpenChange={setBlockDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("board:column.blockDelete.title")}</DialogTitle>
            <DialogDescription>
              {t("board:column.blockDelete.description")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBlockDialogOpen(false)}>
              {t("common:buttons.close")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("board:column.confirmDelete.title", { label: column.label })}
            </DialogTitle>
            <DialogDescription>
              {t("board:column.confirmDelete.description")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              {t("common:buttons.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                onDelete(column.id);
                setDeleteDialogOpen(false);
              }}
            >
              {t("common:buttons.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export const BoardColumn = memo(BoardColumnComponent);
