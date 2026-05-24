import { useState } from "react";
import { Controller } from "react-hook-form";
import type { Control, FieldErrors } from "react-hook-form";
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
}: {
  value: string;
  onChange: (next: string) => void;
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
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          className="flex h-8 w-full items-center justify-between gap-1.5 border-b border-border bg-transparent px-2.5 py-1 text-sm text-primary transition-colors outline-none focus-visible:border-purple"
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

export function SalaryField({ control, errors }: SalaryFieldProps) {
  const { t } = useT(["common"]);
  const lang = i18n.language;
  const defaultCurrency = getDefaultCurrency(lang);

  return (
    <Controller
      name="salary"
      control={control}
      render={({ field }) => {
        const value: Salary | undefined = field.value;
        const isRange =
          value?.max !== null && value?.max !== undefined;

        const editValue: Salary = value ?? {
          min: 0,
          max: null,
          currency: defaultCurrency,
          period: "year",
        };

        const commit = (next: Salary | undefined) => {
          field.onChange(next);
        };

        const handleMinChange = (raw: string) => {
          const parsed = parseNumberInput(raw);
          if (parsed === null || parsed === 0) {
            if (value === undefined) return;
            if (isRange) {
              commit({ ...editValue, min: 0 });
            } else {
              commit(undefined);
            }
            return;
          }
          commit({ ...editValue, min: parsed });
        };

        const handleMaxChange = (raw: string) => {
          const parsed = parseNumberInput(raw);
          commit({
            ...editValue,
            max: parsed ?? 0,
          });
        };

        const handleCurrencyChange = (next: string) => {
          if (value === undefined) return;
          commit({ ...editValue, currency: next });
        };

        const handlePeriodChange = (next: SalaryPeriod) => {
          if (value === undefined) return;
          commit({ ...editValue, period: next });
        };

        const handleRangeToggle = (checked: boolean) => {
          if (checked) {
            commit({
              min: editValue.min,
              max: editValue.min || 0,
              currency: editValue.currency,
              period: editValue.period,
            });
          } else {
            if (value === undefined) return;
            commit({
              min: editValue.min,
              max: null,
              currency: editValue.currency,
              period: editValue.period,
            });
          }
        };

        const minDisplay = value === undefined ? "" : String(editValue.min);
        const maxDisplay =
          value === undefined || editValue.max === null
            ? ""
            : String(editValue.max);

        const minError = errors.salary?.min?.message;
        const maxError = errors.salary?.max?.message;

        return (
          <div className="flex flex-col gap-3">
            <label className={fieldLabel}>
              {t("jobDialog.fields.salary")}
            </label>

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
                    value={minDisplay}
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
                    value={maxDisplay}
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
                  value={minDisplay}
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
                value={editValue.currency}
                onChange={handleCurrencyChange}
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className={fieldLabel}>
                {t("jobDialog.salary.period")}
              </label>
              <Select
                value={editValue.period}
                onValueChange={(v) => handlePeriodChange(v as SalaryPeriod)}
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
      }}
    />
  );
}
