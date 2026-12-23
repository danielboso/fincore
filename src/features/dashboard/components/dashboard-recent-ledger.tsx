import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { CheckCircle2, ChevronRight, Receipt } from "lucide-react"
import type { Transaction } from "@/features/transactions/types"
import { useLocale } from "@/core/i18n/use-locale"
import { DashboardRecentLedgerItem } from "@/features/dashboard/components/dashboard-recent-ledger-item"

interface DashboardRecentLedgerProps {
  transactions: Array<Transaction>
  totalTransactionCount: number
}

export function DashboardRecentLedger({
  transactions,
  totalTransactionCount,
}: DashboardRecentLedgerProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const recentTransactions = transactions.slice(0, 7)

  return (
    <section className="flex flex-col rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-5 shadow-sm backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
        <div>
          <h3 className="text-sm font-semibold text-white">
            {t("dashboardPage.ledger.title")}
          </h3>
          <p className="font-mono text-[11px] text-zinc-400">
            {t("dashboardPage.ledger.monthMovements", {
              count: transactions.length,
            })}
          </p>
        </div>
        <Link
          to="/transactions"
          className="flex items-center gap-0.5 font-mono text-xs font-medium whitespace-nowrap text-primary transition-colors hover:text-primary/80"
        >
          <span>
            {t("dashboardPage.ledger.viewAll", {
              count: totalTransactionCount,
            })}
          </span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-2 divide-y divide-white/[0.04]">
        {recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Receipt className="h-8 w-8 text-zinc-600" />
            <p className="mt-2 text-xs text-zinc-400">
              {t("dashboardPage.ledger.noTransactions")}
            </p>
          </div>
        ) : (
          recentTransactions.map((tx) => (
            <DashboardRecentLedgerItem
              key={tx.id}
              transaction={tx}
              locale={locale}
            />
          ))
        )}
      </div>

      <div className="mt-2 flex items-center justify-end border-t border-white/[0.06] pt-3 font-mono text-[11px] text-zinc-400">
        <span className="flex items-center gap-1 text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          {t("dashboardPage.ledger.pendingCount")}
        </span>
      </div>
    </section>
  )
}
