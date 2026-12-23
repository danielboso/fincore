import type { Transaction } from "@/features/transactions/types"
import { parseMonthString } from "@/features/dashboard/date-utils"
import { TransactionType } from "@/features/transactions/types"

const BURNDOWN_WINDOW_DAYS = 14
const MAX_BAR_HEIGHT_PX = 56
const MIN_NON_ZERO_BAR_PX = 8
const EMPTY_BAR_PX = 4

export type BurndownBarStatus = "alert" | "today" | "normal"

export interface BurndownBar {
  key: string
  dayNumber: string
  cents: number
  height: number
  status: BurndownBarStatus
  isToday: boolean
}

export interface MacroRatios {
  expenseRatio: number
  savingsRatio: number
  marginPercent: string
}

export interface BurndownSummary {
  bars: Array<BurndownBar>
  dailyAverageCents: number
  dailyTargetCents: number
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function calculateMacroRatios(
  totalIncomeCents: number,
  totalExpenseCents: number
): MacroRatios {
  const expenseRatio =
    totalIncomeCents > 0
      ? Math.min(100, Math.round((totalExpenseCents / totalIncomeCents) * 100))
      : totalExpenseCents > 0
        ? 100
        : 0

  const savingsRatio = Math.max(0, 100 - expenseRatio)
  const marginPercent =
    totalIncomeCents > 0
      ? (
          ((totalIncomeCents - totalExpenseCents) / totalIncomeCents) *
          100
        ).toFixed(1)
      : "0.0"

  return { expenseRatio, savingsRatio, marginPercent }
}

export function buildBurndownSummary(
  month: string,
  transactions: Array<Transaction>,
  totalIncomeCents: number
): BurndownSummary {
  const { year, monthIndex } = parseMonthString(month)
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate()
  const dailyTargetCents =
    totalIncomeCents > 0 ? Math.round(totalIncomeCents / daysInMonth) : 0

  const expenseByDate = new Map<string, number>()
  for (const tx of transactions) {
    if (tx.type === TransactionType.EXPENSE) {
      expenseByDate.set(
        tx.transactionDate,
        (expenseByDate.get(tx.transactionDate) ?? 0) + tx.valueInCents
      )
    }
  }

  const now = new Date()
  const todayIso = toIsoDate(now)
  const isCurrentMonth =
    now.getFullYear() === year && now.getMonth() === monthIndex
  const anchorDate = new Date(
    year,
    monthIndex,
    isCurrentMonth ? now.getDate() : daysInMonth
  )

  const rawDays = Array.from({ length: BURNDOWN_WINDOW_DAYS }, (_, index) => {
    const offset = BURNDOWN_WINDOW_DAYS - 1 - index
    const date = new Date(anchorDate)
    date.setDate(anchorDate.getDate() - offset)
    const key = toIsoDate(date)
    return {
      key,
      dayNumber: String(date.getDate()).padStart(2, "0"),
      cents: expenseByDate.get(key) ?? 0,
      isToday: key === todayIso,
    }
  })

  const maxCents = Math.max(...rawDays.map((day) => day.cents), 1)
  const windowTotalCents = rawDays.reduce((sum, day) => sum + day.cents, 0)

  const bars: Array<BurndownBar> = rawDays.map((day) => {
    const isAlert = dailyTargetCents > 0 && day.cents > dailyTargetCents
    const status: BurndownBarStatus = isAlert
      ? "alert"
      : day.isToday
        ? "today"
        : "normal"

    return {
      key: day.key,
      dayNumber: day.dayNumber,
      cents: day.cents,
      height:
        day.cents > 0
          ? Math.max(
              MIN_NON_ZERO_BAR_PX,
              Math.round((day.cents / maxCents) * MAX_BAR_HEIGHT_PX)
            )
          : EMPTY_BAR_PX,
      status,
      isToday: day.isToday,
    }
  })

  return {
    bars,
    dailyAverageCents: Math.round(windowTotalCents / BURNDOWN_WINDOW_DAYS),
    dailyTargetCents,
  }
}
