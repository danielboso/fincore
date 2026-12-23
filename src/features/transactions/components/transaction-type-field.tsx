import { FieldError, Label, Radio, RadioGroup } from "@heroui/react"
import { ArrowDown, ArrowUp } from "lucide-react"
import { useTranslation } from "react-i18next"
import { TransactionType } from "@/features/transactions/types"

const TRANSACTION_TYPE_OPTIONS = [
  {
    value: TransactionType.EXPENSE,
    labelKey: "transactionsPage.types.expense",
    icon: ArrowUp,
    selectedClass:
      "data-[selected=true]:bg-rose-500/20 data-[selected=true]:text-rose-400",
  },
  {
    value: TransactionType.INCOME,
    labelKey: "transactionsPage.types.income",
    icon: ArrowDown,
    selectedClass:
      "data-[selected=true]:bg-emerald-500/20 data-[selected=true]:text-emerald-400",
  },
] as const

interface TransactionTypeFieldProps {
  value: TransactionType
  onChange: (value: TransactionType) => void
  errorMessage?: string
}

export function TransactionTypeField({
  value,
  onChange,
  errorMessage,
}: TransactionTypeFieldProps) {
  const { t } = useTranslation()

  const handleValueChange = (selectedValue: string) => {
    if (
      selectedValue === TransactionType.EXPENSE ||
      selectedValue === TransactionType.INCOME
    ) {
      onChange(selectedValue)
    }
  }

  return (
    <RadioGroup
      aria-label={t("transactionsPage.form.typeLabel")}
      orientation="horizontal"
      isInvalid={Boolean(errorMessage)}
      value={value}
      onChange={handleValueChange}
      className="gap-2"
    >
      <div className="flex w-full items-center rounded-xl border border-white/10 bg-zinc-900/70 p-1">
        {TRANSACTION_TYPE_OPTIONS.map((option) => {
          const Icon = option.icon

          return (
            <Radio
              key={option.value}
              value={option.value}
              className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium text-zinc-400 transition-all hover:text-zinc-100 focus-visible:ring-2 focus-visible:ring-focus data-[focus-visible=true]:ring-2 data-[focus-visible=true]:ring-focus data-[pressed=true]:scale-[0.98] data-[selected=true]:font-semibold data-[selected=true]:shadow-sm ${option.selectedClass}`}
            >
              <Radio.Content className="flex flex-row items-center justify-center gap-1.5">
                <Icon className="size-4 shrink-0" />
                <Label className="cursor-pointer text-inherit">
                  {t(option.labelKey)}
                </Label>
              </Radio.Content>
            </Radio>
          )
        })}
      </div>
      <FieldError className="w-full text-xs text-danger">
        {errorMessage}
      </FieldError>
    </RadioGroup>
  )
}
