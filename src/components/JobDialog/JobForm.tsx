import { Controller } from "react-hook-form";
import type {
  Control,
  FieldErrors,
  UseFormHandleSubmit,
  UseFormRegister,
} from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { TagInput } from "@/components/TagInput";
import { useT } from "@/i18n/hooks";
import type { Job } from "@/pages/Board/types";
import {
  BENEFITS_MAX,
  DESCRIPTION_MAX,
  NOTES_MAX,
  type FormValues,
} from "./helpers";

interface JobFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  job?: Job;
  isEditable: boolean;
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
  errors: FieldErrors<FormValues>;
  handleSubmit: UseFormHandleSubmit<FormValues>;
  onValid: (values: FormValues) => void;
  onCancel: () => void;
  title: string;
  description: string;
}

export function JobForm(props: JobFormProps) {
  const {
    open,
    onOpenChange,
    job,
    isEditable,
    register,
    control,
    errors,
    handleSubmit,
    onValid,
    onCancel,
    title,
    description,
  } = props;
  const { t } = useT(["common", "board"]);

  const fieldLabel = "text-xs text-secondary";
  const errorText = "text-red-500 text-xs";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] sm:max-w-3xl max-h-[90dvh] overflow-y-auto overflow-x-hidden pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogHeader className="mb-2 sm:mb-4">
          <div className="flex flex-col gap-2 min-w-0">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </div>
        </DialogHeader>

        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.company")}{" "}
                <span className="text-muted">*</span>
              </label>
              <Input
                {...register("company")}
                placeholder={t("jobDialog.placeholders.company")}
              />
              {errors.company && (
                <p className={errorText}>{errors.company.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.title")}{" "}
                <span className="text-muted">*</span>
              </label>
              <Input
                {...register("title")}
                placeholder={t("jobDialog.placeholders.title")}
              />
              {errors.title && (
                <p className={errorText}>{errors.title.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.description")}{" "}
                <span className="text-muted">*</span>
              </label>
              <Textarea
                {...register("description")}
                maxLength={DESCRIPTION_MAX}
                error={errors.description?.message}
                placeholder={t("jobDialog.placeholders.description")}
                className="min-h-[200px] border border-border rounded-lg"
              />
            </div>

            {!!job?.matchVerdict?.trim() && (
              <div className="flex flex-col gap-1">
                <label className={fieldLabel}>
                  {t("jobDialog.fields.matchVerdict")}
                </label>
                <div className="min-h-[80px] border border-border rounded-lg px-3 py-2 text-sm italic text-muted whitespace-pre-wrap leading-relaxed">
                  {job.matchVerdict}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.notes")}
              </label>
              <Textarea
                {...register("notes")}
                maxLength={NOTES_MAX}
                error={errors.notes?.message}
                placeholder={t("jobDialog.placeholders.notes")}
                className="min-h-[80px] border border-border rounded-lg"
              />
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.requiredSkills")}{" "}
                <span className="text-muted">*</span>
              </label>
              <Controller
                name="requiredSkills"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    isEditable={isEditable}
                    defaultVariant="neutral"
                  />
                )}
              />
              {errors.requiredSkills && (
                <p className={errorText}>{errors.requiredSkills.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.niceToHaveSkills")}
              </label>
              <Controller
                name="niceToHaveSkills"
                control={control}
                render={({ field }) => (
                  <TagInput
                    value={field.value}
                    onChange={field.onChange}
                    isEditable={isEditable}
                    defaultVariant="neutral"
                  />
                )}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.contractType")}
              </label>
              <Input
                {...register("contractType")}
                placeholder={t("jobDialog.placeholders.contractType")}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.salary")}
              </label>
              <Input
                {...register("salary")}
                placeholder={t("jobDialog.placeholders.salary")}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.jobUrl")}
              </label>
              <Input
                {...register("jobUrl")}
                placeholder={t("jobDialog.placeholders.jobUrl")}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.fields.benefits")}
              </label>
              <Textarea
                {...register("benefits")}
                maxLength={BENEFITS_MAX}
                error={errors.benefits?.message}
                placeholder={t("jobDialog.placeholders.benefits")}
                className="min-h-[80px] border border-border rounded-lg"
              />
            </div>
          </div>
        </div>

        <DialogFooter className="bg-transparent mx-0 mb-0 mt-6 p-0 pt-4 border-t border-border sm:items-center">
          <span className="text-muted text-xs sm:mr-auto">
            {t("jobDialog.requiredFields")}
          </span>
          <Button variant="outline" onClick={onCancel}>
            {t("buttons.cancel")}
          </Button>
          <Button onClick={handleSubmit(onValid)}>{t("buttons.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
