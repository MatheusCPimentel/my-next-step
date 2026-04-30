import type { ReactNode } from "react";
import type { VariantProps } from "class-variance-authority";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button-variants";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmationModalProps {
  icon?: ReactNode;
  title: string;
  description: string;
  primaryButtonText: string;
  primaryButtonVariant?: VariantProps<typeof buttonVariants>["variant"];
  secondaryButtonText?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  areButtonsColumn?: boolean;
}

export function ConfirmationModal({
  icon,
  title,
  description,
  primaryButtonText,
  primaryButtonVariant = "default",
  secondaryButtonText,
  onConfirm,
  onCancel,
  areButtonsColumn = false,
}: ConfirmationModalProps) {
  return (
    <Dialog open>
      <DialogContent
        showCloseButton={false}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
        className="block w-full max-w-sm p-6 md:p-8 gap-0 text-center"
      >
        {icon && (
          <div className="size-8 mb-4 mx-auto flex items-center justify-center">
            {icon}
          </div>
        )}
        <DialogTitle className="text-lg leading-normal text-primary">
          {title}
        </DialogTitle>
        <DialogDescription className="mt-2">{description}</DialogDescription>
        {secondaryButtonText === undefined ? (
          <div className="mt-6 flex justify-center">
            <Button variant={primaryButtonVariant} onClick={onConfirm}>
              {primaryButtonText}
            </Button>
          </div>
        ) : areButtonsColumn ? (
          <div className="mt-6 flex flex-col items-center gap-3">
            <Button variant={primaryButtonVariant} onClick={onConfirm}>
              {primaryButtonText}
            </Button>
            <Button
              variant="ghost"
              onClick={onCancel}
              className="text-sm text-muted border-0"
            >
              {secondaryButtonText}
            </Button>
          </div>
        ) : (
          <div className="mt-6 flex flex-row items-center justify-center gap-3">
            <Button variant="outline" onClick={onCancel}>
              {secondaryButtonText}
            </Button>
            <Button variant={primaryButtonVariant} onClick={onConfirm}>
              {primaryButtonText}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
