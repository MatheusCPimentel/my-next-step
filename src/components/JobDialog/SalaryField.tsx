import { useState } from "react";
import { Controller } from "react-hook-form";
import type {
  Control,
  ControllerRenderProps,
  FieldErrors,
} from "react-hook-form";
import { Check, ChevronsUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useT } from "@/i18n/hooks";
import i18n from "@/i18n";
import {
  COMMON_CURRENCIES,
  getAllCurrencyCodes,
  getCurrencyName,
  getDefaultCurrency,
} from "@/lib/salary";
import { cn } from "@/lib/utils";
import type { Salary, SalaryPeriod } from "@/pages/Board/types";
import type { FormValues } from "./helpers";

const fieldLabel = "text-xs text-secondary";
const errorText = "text-red-500 text-xs";

interface SalaryFieldProps {
  control: Control<FormValues>;
  errors: FieldErrors<FormValues>;
}

function parseNumberInput(raw: string): number | null {
  if (raw === "") return null;
  const n = Number(raw);
  if (Number.isNaN(n)) return null;
  return n;
}

function CurrencyCombobox({
  value,
  onChange,
  disabled = false,
}: {
  value: string;
  onChange: (next: string) => void;
  disabled?: boolean;
}) {
  const { t } = useT(["common"]);
  const [open, setOpen] = useState(false);
  const lang = i18n.language;

  const allCodes = getAllCurrencyCodes();
  const commonSet = new Set<string>(COMMON_CURRENCIES);
  const restCodes = allCodes.filter((c) => !commonSet.has(c));

  const selectedName = getCurrencyName(value, lang);
  const selectedLabel =
    selectedName && selectedName !== value
      ? `${value} — ${selectedName}`
      : value;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
        setOpen(next);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            "flex h-8 w-full items-center justify-between gap-1.5 border-b border-border bg-transparent px-2.5 py-1 text-sm text-primary transition-colors outline-none focus-visible:border-purple",
            "disabled:opacity-50 disabled:cursor-not-allowed",
          )}
        >
          <span className="truncate">{selectedLabel}</span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput
            placeholder={t("jobDialog.salary.currencySearchPlaceholder")}
          />
          <CommandList>
            <CommandEmpty>{t("jobDialog.salary.currencyEmpty")}</CommandEmpty>
            <CommandGroup heading={t("jobDialog.salary.currencyCommonHeading")}>
              {COMMON_CURRENCIES.map((code) => {
                const name = getCurrencyName(code, lang);
                return (
                  <CommandItem
                    key={code}
                    value={`${code} ${name}`}
                    onSelect={() => {
                      onChange(code);
                      setOpen(false);
                    }}
                  >
                    <span className="flex-1 truncate">
                      <span className="font-medium text-primary">{code}</span>
                      {name && name !== code && (
                        <span className="text-muted"> — {name}</span>
                      )}
                    </span>
                    {value === code && (
                      <Check className="size-4 text-purple-soft" />
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
            {restCodes.length > 0 && (
              <CommandGroup
                heading={t("jobDialog.salary.currencyAllHeading")}
              >
                {restCodes.map((code) => {
                  const name = getCurrencyName(code, lang);
                  return (
                    <CommandItem
                      key={code}
                      value={`${code} ${name}`}
                      onSelect={() => {
                        onChange(code);
                        setOpen(false);
                      }}
                    >
                      <span className="flex-1 truncate">
                        <span className="font-medium text-primary">{code}</span>
                        {name && name !== code && (
                          <span className="text-muted"> — {name}</span>
                        )}
                      </span>
                      {value === code && (
                        <Check className="size-4 text-purple-soft" />
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

type SalaryFormField = ControllerRenderProps<FormValues, "salary">;
type Translate = ReturnType<typeof useT>["t"];

interface SalaryFieldInnerProps {
  field: SalaryFormField;
  errors: FieldErrors<FormValues>;
  t: Translate;
  defaultCurrency: string;
}

function SalaryFieldInner({
  field,
  errors,
  t,
  defaultCurrency,
}: SalaryFieldInnerProps) {
  const value = field.value as Salary | undefined;

  const [isRange, setIsRange] = useState<boolean>(
    value?.max !== null && value?.max !== undefined,
  );
  const [draftCurrency, setDraftCurrency] = useState<string>(
    value?.currency ?? defaultCurrency,
  );
  const [draftPeriod, setDraftPeriod] = useState<SalaryPeriod>(
    value?.period ?? "year",
  );

  const displayCurrency = value?.currency ?? draftCurrency;
  const displayPeriod = value?.period ?? draftPeriod;

  const minStr = value?.min !== undefined ? String(value.min) : "";
  const maxStr =
    value?.max !== undefined && value?.max !== null ? String(value.max) : "";

  const disabled = value === undefined;

  const handleMinChange = (raw: string) => {
    const parsed = parseNumberInput(raw);
    if (parsed === null || parsed <= 0) {
      field.onChange(undefined);
      return;
    }
    field.onChange({
      min: parsed,
      max: isRange ? (value?.max ?? null) : null,
      currency: displayCurrency,
      period: displayPeriod,
    });
  };

  const handleMaxChange = (raw: string) => {
    if (!value) return;
    const parsed = parseNumberInput(raw);
    field.onChange({ ...value, max: parsed });
  };

  const handleRangeToggle = (checked: boolean) => {
    setIsRange(checked);
    if (!value) return;
    field.onChange({
      ...value,
      max: checked ? (value.max ?? value.min) : null,
    });
  };

  const handleCurrencyChange = (next: string) => {
    setDraftCurrency(next);
    if (value) field.onChange({ ...value, currency: next });
  };

  const handlePeriodChange = (next: SalaryPeriod) => {
    setDraftPeriod(next);
    if (value) field.onChange({ ...value, period: next });
  };

  const minError = errors.salary?.min?.message;
  const maxError = errors.salary?.max?.message;

  return (
    <div className="flex flex-col gap-3">
      <label className={fieldLabel}>{t("jobDialog.fields.salary")}</label>

      <div className="flex items-center gap-2">
        <Switch
          id="salary-range-toggle"
          size="sm"
          checked={isRange}
          onCheckedChange={handleRangeToggle}
        />
        <label
          htmlFor="salary-range-toggle"
          className="text-xs text-secondary cursor-pointer select-none"
        >
          {t("jobDialog.salary.rangeToggle")}
        </label>
      </div>

      {isRange ? (
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label className={fieldLabel}>
              {t("jobDialog.salary.from")}
            </label>
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              value={minStr}
              placeholder={t("jobDialog.salary.amountPlaceholder")}
              onChange={(e) => handleMinChange(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className={fieldLabel}>
              {t("jobDialog.salary.to")}
            </label>
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              value={maxStr}
              placeholder={t("jobDialog.salary.amountPlaceholder")}
              onChange={(e) => handleMaxChange(e.target.value)}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          <label className={fieldLabel}>
            {t("jobDialog.salary.amount")}
          </label>
          <Input
            type="number"
            inputMode="decimal"
            min={0}
            value={minStr}
            placeholder={t("jobDialog.salary.amountPlaceholder")}
            onChange={(e) => handleMinChange(e.target.value)}
          />
        </div>
      )}

      {(minError || maxError) && (
        <p className={errorText}>{maxError ?? minError}</p>
      )}

      <div className="flex flex-col gap-1">
        <label className={fieldLabel}>
          {t("jobDialog.salary.currency")}
        </label>
        <CurrencyCombobox
          value={displayCurrency}
          onChange={handleCurrencyChange}
          disabled={disabled}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className={fieldLabel}>
          {t("jobDialog.salary.period")}
        </label>
        <Select
          value={displayPeriod}
          onValueChange={(v) => handlePeriodChange(v as SalaryPeriod)}
          disabled={disabled}
        >
          <SelectTrigger className="w-full h-8 border-b border-border bg-transparent px-2.5 py-1 text-primary">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="year">
              {t("jobDialog.salary.periodOptions.year")}
            </SelectItem>
            <SelectItem value="month">
              {t("jobDialog.salary.periodOptions.month")}
            </SelectItem>
            <SelectItem value="hour">
              {t("jobDialog.salary.periodOptions.hour")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

export function SalaryField({ control, errors }: SalaryFieldProps) {
  const { t } = useT(["common"]);
  const lang = i18n.language;
  const defaultCurrency = getDefaultCurrency(lang);

  return (
    <Controller
      name="salary"
      control={control}
      render={({ field }) => (
        <SalaryFieldInner
          field={field}
          errors={errors}
          t={t}
          defaultCurrency={defaultCurrency}
        />
      )}
    />
  );
}
