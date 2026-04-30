import { memo } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Job } from "@/pages/Board/types";
import { JobCardView } from "@/pages/Board/components/JobCard/JobCardView";

interface JobCardProps {
  job: Job;
  dragging?: boolean;
  onClick?: () => void;
}

function JobCardComponent({ job, dragging, onClick }: JobCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: job.id,
    data: { type: "card", columnId: job.columnId },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <JobCardView
      ref={setNodeRef}
      job={job}
      dragging={dragging}
      onClick={onClick}
      style={style}
      {...attributes}
      {...listeners}
    />
  );
}

export const JobCard = memo(JobCardComponent);

export { JobCardView } from "@/pages/Board/components/JobCard/JobCardView";
