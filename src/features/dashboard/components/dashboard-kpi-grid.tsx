import { useTranslation } from "react-i18next"
import { useLocale } from "@/core/i18n/use-locale"
import { ArrowDownLeft, ArrowUpRight, Landmark } from "lucide-react"
import { formatCentsToCurrency } from "@/lib/formatters"
import { formatMonthName, shiftMonth } from "@/features/dashboard/date-utils"
import { getMonthBounds } from "@/features/dashboard/functions"

interface DashboardKpiGridProps {
  month?: string
  totalIncomeCents: number
  totalExpenseCents: number
  initialBalanceCents?: number
}

export function DashboardKpiGrid({
  month,
  totalIncomeCents,
  totalExpenseCents,
  initialBalanceCents = 0,
}: DashboardKpiGridProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const activeMonth = month ?? getMonthBounds().month
  const previousMonthName = formatMonthName(shiftMonth(activeMonth, -1), locale)

  const netSavingsCents = totalIncomeCents - totalExpenseCents
  const savingsRate =
    totalIncomeCents > 0
      ? Math.max(0, Math.round((netSavingsCents / totalIncomeCents) * 100))
      : 0

  const projectedClosingCents = initialBalanceCents + netSavingsCents

  const expenseBudgetRatio =
    totalIncomeCents > 0
      ? Math.min(100, Math.round((totalExpenseCents / totalIncomeCents) * 100))
      : totalExpenseCents > 0
        ? 100
        : 0

  const realizedIncomePercent = totalIncomeCents > 0 ? 100 : 0

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.16]">
        <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/10" />
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              {t("dashboardPage.kpis.initialBalance")}
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-zinc-900/80 text-zinc-300">
              <Landmark className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5">
            <span className="font-mono text-xl font-bold tracking-tight text-white tabular-nums 2xl:text-2xl">
              {formatCentsToCurrency(initialBalanceCents)}
            </span>
          </div>
        </div>
        <div className="mt-3 flex min-h-10 items-center border-t border-white/[0.06] pt-2.5 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
            <span className="truncate font-mono text-[10px] text-zinc-300">
              {t("dashboardPage.kpis.initialBalanceNote", {
                month: previousMonthName,
              })}
            </span>
          </div>
        </div>
      </div>

      <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.16]">
        <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-emerald-500/5 blur-2xl transition-all group-hover:bg-emerald-500/10" />
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              {t("dashboardPage.kpis.monthlyIncome")}
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <ArrowDownLeft className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-xl font-bold tracking-tight text-emerald-400 tabular-nums 2xl:text-2xl">
              {formatCentsToCurrency(totalIncomeCents)}
            </span>
          </div>
        </div>
        <div className="mt-3 flex min-h-10 flex-col justify-center space-y-1.5 border-t border-white/[0.06] pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] text-zinc-400">
            <span className="truncate">
              {t("dashboardPage.kpis.projectedIncome")}:{" "}
              {formatCentsToCurrency(totalIncomeCents)}
            </span>
            <span className="shrink-0 font-semibold text-emerald-400">
              {t("dashboardPage.kpis.realized", {
                percent: realizedIncomePercent,
              })}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
            <div
              className="h-full rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50 transition-all"
              style={{ width: `${realizedIncomePercent}%` }}
            />
          </div>
        </div>
      </div>

      <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.16]">
        <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-rose-500/5 blur-2xl transition-all group-hover:bg-rose-500/10" />
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              {t("dashboardPage.kpis.consolidatedExpenses")}
            </span>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </div>
          </div>
          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <span className="font-mono text-xl font-bold tracking-tight text-rose-400 tabular-nums 2xl:text-2xl">
              {formatCentsToCurrency(totalExpenseCents)}
            </span>
            {totalIncomeCents > 0 && (
              <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                / {formatCentsToCurrency(totalIncomeCents)}
              </span>
            )}
          </div>
        </div>
        <div className="mt-3 flex min-h-10 flex-col justify-center space-y-1.5 border-t border-white/[0.06] pt-2.5">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px]">
            <span className="truncate font-medium text-emerald-400">
              {t("dashboardPage.kpis.margin")}:{" "}
              {formatCentsToCurrency(Math.max(0, netSavingsCents))}
            </span>
            <span className="shrink-0 font-semibold text-amber-400">
              {expenseBudgetRatio}% {t("dashboardPage.kpis.consumed")}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 to-rose-500 transition-all"
              style={{
                width: `${expenseBudgetRatio > 0 ? Math.min(100, Math.max(5, expenseBudgetRatio)) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-950/95 p-4 shadow-sm backdrop-blur-xl transition-all hover:border-white/[0.16]">
        <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-primary/5 blur-2xl transition-all group-hover:bg-primary/10" />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="truncate font-mono text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
              {t("dashboardPage.kpis.netSavings")}
            </span>
            <span className="shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold whitespace-nowrap text-emerald-400">
              {t("dashboardPage.kpis.savingsRate")} {savingsRate}%
            </span>
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`font-mono text-xl font-bold tracking-tight tabular-nums 2xl:text-2xl ${
                netSavingsCents >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {netSavingsCents >= 0 ? "+" : "-"}
              {formatCentsToCurrency(Math.abs(netSavingsCents))}
            </span>
          </div>
        </div>
        <div className="mt-3 flex min-h-10 flex-wrap items-center justify-between gap-1.5 border-t border-white/[0.06] pt-2.5 font-mono text-[10px]">
          <span className="text-zinc-400">
            {t("dashboardPage.kpis.projectedClose")}:
          </span>
          <span className="rounded border border-white/10 bg-zinc-900 px-2 py-0.5 font-bold text-white tabular-nums">
            {formatCentsToCurrency(projectedClosingCents)}
          </span>
        </div>
      </div>
    </section>
  )
}
