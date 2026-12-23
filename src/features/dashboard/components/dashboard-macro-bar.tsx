import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { PieChart, ShieldCheck, TrendingUp } from "lucide-react"
import type { BurndownBarStatus } from "@/features/dashboard/macro-metrics"
import type { Transaction } from "@/features/transactions/types"
import { useLocale } from "@/core/i18n/use-locale"
import { formatCentsToCurrency } from "@/lib/formatters"
import { formatMonthName } from "@/features/dashboard/date-utils"
import {
  buildBurndownSummary,
  calculateMacroRatios,
} from "@/features/dashboard/macro-metrics"

interface DashboardMacroBarProps {
  month: string
  transactions: Array<Transaction>
  totalExpenseCents: number
  totalIncomeCents: number
}

const BAR_STYLES: Record<BurndownBarStatus, { bar: string; label: string }> = {
  alert: {
    bar: "bg-rose-500 hover:bg-rose-400 shadow-sm shadow-rose-500/40",
    label: "text-rose-400 font-bold",
  },
  today: {
    bar: "bg-primary hover:bg-primary/80 ring-1 ring-primary",
    label: "text-primary font-bold",
  },
  normal: {
    bar: "bg-emerald-500/70 hover:bg-emerald-400",
    label: "text-zinc-500",
  },
}

export function DashboardMacroBar({
  month,
  transactions,
  totalExpenseCents,
  totalIncomeCents,
}: DashboardMacroBarProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const monthName = formatMonthName(month, locale)

  const { expenseRatio, savingsRatio, marginPercent } = useMemo(
    () => calculateMacroRatios(totalIncomeCents, totalExpenseCents),
    [totalIncomeCents, totalExpenseCents]
  )

  const { bars, dailyAverageCents, dailyTargetCents } = useMemo(
    () => buildBurndownSummary(month, transactions, totalIncomeCents),
    [month, transactions, totalIncomeCents]
  )

  const hasFlow = totalIncomeCents > 0 || totalExpenseCents > 0

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-5 shadow-sm backdrop-blur-xl lg:col-span-5">
        <div>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                {t("dashboardPage.macro.title")}
              </h3>
              <p className="mt-0.5 text-sm font-bold text-white">
                {t("dashboardPage.macro.subtitle", { month: monthName })}
              </p>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.08] bg-zinc-900/80 text-zinc-400">
              <PieChart className="h-4 w-4" />
            </div>
          </div>

          <div className="mt-4 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-zinc-900 p-0.5">
            {hasFlow ? (
              <>
                {expenseRatio > 0 && (
                  <div
                    className="h-full rounded-l-full bg-rose-500 transition-all hover:opacity-90"
                    style={{ width: `${expenseRatio}%` }}
                    title={`${t("dashboardPage.macro.expenses")}: ${expenseRatio}%`}
                  />
                )}
                {savingsRatio > 0 && (
                  <div
                    className="h-full rounded-r-full bg-emerald-500 transition-all hover:opacity-90"
                    style={{ width: `${savingsRatio}%` }}
                    title={`${t("dashboardPage.macro.savings")}: ${savingsRatio}%`}
                  />
                )}
              </>
            ) : (
              <div className="h-full w-full rounded-full bg-zinc-800/70" />
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 font-mono text-[11px] sm:grid-cols-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-rose-500" />
              <span className="truncate text-zinc-300">
                {t("dashboardPage.macro.expenses")} ({expenseRatio}%)
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <span className="truncate text-zinc-300">
                {t("dashboardPage.macro.savings")} ({savingsRatio}%)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-zinc-400">
              <ShieldCheck className="h-3 w-3 shrink-0 text-emerald-400" />
              <span className="truncate">
                {t("dashboardPage.macro.margin", { percent: marginPercent })}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-5 shadow-sm backdrop-blur-xl lg:col-span-7">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <p className="font-mono text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                {t("dashboardPage.burndown.title")}
              </p>
              <p className="text-xs text-zinc-300">
                {t("dashboardPage.burndown.dailyAverage")}:{" "}
                <span className="font-mono font-bold text-white">
                  {formatCentsToCurrency(dailyAverageCents)}{" "}
                  {t("dashboardPage.burndown.perDay")}
                </span>{" "}
                · {t("dashboardPage.burndown.dailyTarget")}:{" "}
                <span className="font-mono text-zinc-400">
                  {formatCentsToCurrency(dailyTargetCents)}{" "}
                  {t("dashboardPage.burndown.perDay")}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-400">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />{" "}
              {t("dashboardPage.burndown.normal")}
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-500" />{" "}
              {t("dashboardPage.burndown.peak")}
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-primary" />{" "}
              {t("dashboardPage.burndown.today")}
            </div>
          </div>
        </div>

        <div className="mt-4 flex h-16 items-end justify-between gap-1.5 border-t border-white/[0.06] px-1 pt-3">
          {bars.map((bar) => {
            const style = BAR_STYLES[bar.status]
            const dayLabel = bar.isToday
              ? t("dashboardPage.burndown.todayLabel")
              : bar.dayNumber

            return (
              <div
                key={bar.key}
                className="flex flex-1 flex-col items-center gap-1"
                title={`${bar.key}: ${formatCentsToCurrency(bar.cents)}`}
              >
                <div
                  className={`w-full rounded-t transition-all ${style.bar}`}
                  style={{ height: `${bar.height}px` }}
                />
                <span className={`font-mono text-[9px] ${style.label}`}>
                  {dayLabel}
                </span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
