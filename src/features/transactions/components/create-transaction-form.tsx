import { Button, FieldError, Input, Label, TextField } from "@heroui/react"
import { useForm } from "@tanstack/react-form"
import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import { useTranslation } from "react-i18next"
import { TransactionTypeField } from "./transaction-type-field"
import type { ChangeEvent, FormEvent } from "react"
import { insertTransactionSchema } from "@/features/transactions/schemas"
import { createTransaction } from "@/features/transactions/functions"
import { TransactionType } from "@/features/transactions/types"
import { parseToCents } from "@/lib/formatters"

interface CreateTransactionFormProps {
  onSuccess: () => void
  onCancel: () => void
}

export function CreateTransactionForm({
  onSuccess,
  onCancel,
}: CreateTransactionFormProps) {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const [displayValue, setDisplayValue] = useState("")

  const form = useForm({
    validators: {
      onChange: insertTransactionSchema,
    },
    defaultValues: {
      type: TransactionType.EXPENSE,
      valueInCents: 0,
      description: "",
      transactionDate: new Date().toISOString().split("T")[0],
      paymentDate: new Date().toISOString().split("T")[0],
    },
    onSubmit: async ({ value }) => {
      try {
        await createTransaction({ data: value })
        form.reset()
        setDisplayValue("")
        onSuccess()
        await navigate({ to: "/transactions", replace: true })
      } catch (error) {
        console.error("Failed to create transaction:", error)
      }
    },
  })

  const handleAmountChange = (
    event: ChangeEvent<HTMLInputElement>,
    onFieldChange: (cents: number) => void
  ) => {
    const rawValue = event.target.value
    setDisplayValue(rawValue)
    onFieldChange(parseToCents(rawValue))
  }

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    event.stopPropagation()
    form.handleSubmit()
  }

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
      <form.Field
        name="type"
        children={(field) => (
          <TransactionTypeField
            value={field.state.value}
            onChange={field.handleChange}
            errorMessage={field.state.meta.errors[0]?.message}
          />
        )}
      />

      <form.Field
        name="valueInCents"
        children={(field) => {
          const handleAmountInputChange = (
            event: ChangeEvent<HTMLInputElement>
          ) => {
            handleAmountChange(event, field.handleChange)
          }

          return (
            <TextField isInvalid={field.state.meta.errors.length > 0}>
              <Label className="text-sm font-medium">
                {t("transactionsPage.form.valueLabel")}
              </Label>
              <Input
                placeholder={t("transactionsPage.form.valuePlaceholder")}
                name={field.name}
                value={displayValue}
                onBlur={field.handleBlur}
                onChange={handleAmountInputChange}
                className="font-mono"
              />
              <FieldError className="text-xs text-danger">
                {field.state.meta.errors[0]?.message}
              </FieldError>
            </TextField>
          )
        }}
      />

      <form.Field
        name="description"
        children={(field) => {
          const handleDescriptionChange = (
            event: ChangeEvent<HTMLInputElement>
          ) => {
            field.handleChange(event.target.value)
          }

          return (
            <TextField isInvalid={field.state.meta.errors.length > 0}>
              <Label className="text-sm font-medium">
                {t("transactionsPage.form.descriptionLabel")}
              </Label>
              <Input
                placeholder={t("transactionsPage.form.descriptionPlaceholder")}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={handleDescriptionChange}
              />
              <FieldError className="text-xs text-danger">
                {field.state.meta.errors[0]?.message}
              </FieldError>
            </TextField>
          )
        }}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <form.Field
          name="transactionDate"
          children={(field) => {
            const handleTransactionDateChange = (
              event: ChangeEvent<HTMLInputElement>
            ) => {
              field.handleChange(event.target.value)
            }

            return (
              <TextField isInvalid={field.state.meta.errors.length > 0}>
                <Label className="text-sm font-medium">
                  {t("transactionsPage.form.transactionDateLabel")}
                </Label>
                <Input
                  type="date"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={handleTransactionDateChange}
                />
                <FieldError className="text-xs text-danger">
                  {field.state.meta.errors[0]?.message}
                </FieldError>
              </TextField>
            )
          }}
        />

        <form.Field
          name="paymentDate"
          children={(field) => {
            const handlePaymentDateChange = (
              event: ChangeEvent<HTMLInputElement>
            ) => {
              field.handleChange(event.target.value)
            }

            return (
              <TextField isInvalid={field.state.meta.errors.length > 0}>
                <Label className="text-sm font-medium">
                  {t("transactionsPage.form.paymentDateLabel")}
                </Label>
                <Input
                  type="date"
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={handlePaymentDateChange}
                />
                <FieldError className="text-xs text-danger">
                  {field.state.meta.errors[0]?.message}
                </FieldError>
              </TextField>
            )
          }}
        />
      </div>

      <div className="mt-2 flex items-center justify-end gap-3 border-t border-white/[0.08] pt-3">
        <Button variant="ghost" size="sm" onPress={onCancel}>
          {t("common.cancel")}
        </Button>
        <form.Subscribe
          selector={(state) => [state.canSubmit, state.isSubmitting]}
          children={([canSubmit, isSubmitting]) => (
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isDisabled={!canSubmit}
            >
              {isSubmitting
                ? t("common.saving")
                : t("transactionsPage.form.saveTransaction")}
            </Button>
          )}
        />
      </div>
    </form>
  )
}
