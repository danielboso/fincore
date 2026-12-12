import { Button } from "@heroui/react"
import { Calendar, ChevronLeft, ChevronRight, PlusCircle } from "lucide-react"
import { useTranslation } from "react-i18next"
import { useLocale } from "@/core/i18n/use-locale"
import { formatMonthTitle } from "@/features/dashboard/date-utils"

interface DashboardHeaderProps {
  month: string
  onPreviousMonth: () => void
  onNextMonth: () => void
  onNewTransaction: () => void
}

export function DashboardHeader({
  month,
  onPreviousMonth,
  onNextMonth,
  onNewTransaction,
}: DashboardHeaderProps) {
  const { t } = useTranslation()
  const locale = useLocale()
  const monthLabel = formatMonthTitle(month, locale)

  return (
    <header className="flex flex-col items-start justify-between gap-4 border-b border-white/[0.06] pb-5 md:flex-row md:items-center">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white md:text-2xl">
          {t("dashboardPage.title")}
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          {t("dashboardPage.subtitle")}
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center justify-start gap-3 md:w-auto md:justify-end">
        <div className="flex h-10 items-center gap-1 rounded-xl border border-white/[0.08] bg-zinc-900/80 px-1.5 shadow-sm">
          <button
            type="button"
            aria-label={t("dashboardPage.previousMonth")}
            onClick={onPreviousMonth}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 px-2.5">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="font-mono text-xs font-bold tracking-tight whitespace-nowrap text-white">
              {monthLabel}
            </span>
          </div>

          <button
            type="button"
            aria-label={t("dashboardPage.nextMonth")}
            onClick={onNextMonth}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <Button
          variant="primary"
          onPress={onNewTransaction}
          className="flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold whitespace-nowrap text-white shadow-lg shadow-primary/30 transition-all hover:scale-[1.01] hover:bg-primary/90"
        >
          <PlusCircle className="h-4 w-4" />
          <span>{t("dashboardPage.newTransaction")}</span>
        </Button>
      </div>
    </header>
  )
}
