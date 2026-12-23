import { useTranslation } from "react-i18next"
import { ShoppingCart, TrendingUp } from "lucide-react"
import type { Transaction } from "@/features/transactions/types"
import { formatCentsToCurrency } from "@/lib/formatters"
import { formatShortDayMonth } from "@/features/dashboard/date-utils"
import { TransactionType } from "@/features/transactions/types"

interface DashboardRecentLedgerItemProps {
  transaction: Transaction
  locale: string
}

export function DashboardRecentLedgerItem({
  transaction,
  locale,
}: DashboardRecentLedgerItemProps) {
  const { t } = useTranslation()
  const isIncome = transaction.type === TransactionType.INCOME
  const shortDate = formatShortDayMonth(transaction.transactionDate, locale)
  const Icon = isIncome ? TrendingUp : ShoppingCart

  return (
    <div className="flex items-center justify-between rounded-xl px-1.5 py-2.5 transition-colors hover:bg-zinc-900/40">
      <div className="flex min-w-0 items-center gap-2.5">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
            isIncome
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
              : "border-white/[0.08] bg-zinc-900 text-zinc-300"
          }`}
        >
          <Icon className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">
            {transaction.description}
          </p>
          <p
            className={`font-mono text-[10px] ${
              isIncome ? "text-emerald-400" : "text-zinc-400"
            }`}
          >
            {shortDate} ·{" "}
            {isIncome
              ? t("transactionsPage.types.income")
              : t("transactionsPage.types.expense")}
          </p>
        </div>
      </div>

      <span
        className={`ml-2 shrink-0 font-mono text-xs font-bold ${
          isIncome ? "text-emerald-400" : "text-rose-400"
        }`}
      >
        {isIncome ? "+" : "-"} {formatCentsToCurrency(transaction.valueInCents)}
      </span>
    </div>
  )
}
