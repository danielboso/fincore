import { createServerFn } from "@tanstack/react-start"
import { setResponseStatus } from "@tanstack/react-start/server"
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm"
import * as v from "valibot"
import { db } from "@/core/server/db"
import { transactions } from "@/core/server/schema"
import { getSession } from "@/core/auth-functions"
import { type Transaction, TransactionType } from "@/features/transactions/types"

export interface DashboardTotals {
  initialBalanceCents: number
  totalIncomeCents: number
  totalExpenseCents: number
}

export interface DashboardData {
  month: string
  totals: DashboardTotals
  monthTransactions: Array<Transaction>
  totalTransactionCount: number
}

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/

export function getMonthBounds(requestedMonth?: string) {
  const now = new Date()
  let year = now.getFullYear()
  let month = now.getMonth() + 1

  if (requestedMonth) {
    const match = MONTH_PATTERN.exec(requestedMonth)
    if (match) {
      year = Number(match[1])
      month = Number(match[2])
    }
  }

  const normalizedMonth = `${year}-${String(month).padStart(2, "0")}`
  const monthStart = `${normalizedMonth}-01`
  const nextMonthDate = new Date(year, month, 1)
  const nextMonthStart = `${nextMonthDate.getFullYear()}-${String(nextMonthDate.getMonth() + 1).padStart(2, "0")}-01`

  return { month: normalizedMonth, monthStart, nextMonthStart }
}

const dashboardInputSchema = v.optional(
  v.object({
    month: v.optional(v.string()),
  })
)

export const getDashboardTotals = createServerFn({ method: "GET" })
  .inputValidator(dashboardInputSchema)
  .handler(async ({ data }): Promise<DashboardTotals> => {
    const session = await getSession()
    if (!session) {
      setResponseStatus(401)
      throw new Error("Unauthorized")
    }

    const { monthStart, nextMonthStart } = getMonthBounds(data?.month)

    const rows = await db
      .select({
        initialBalanceCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then -${transactions.valueInCents} else 0 end), 0)`.mapWith(
          Number
        ),
        totalIncomeCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
          Number
        ),
        totalExpenseCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
          Number
        ),
      })
      .from(transactions)
      .where(
        and(
          eq(transactions.userId, session.user.id),
          lt(transactions.transactionDate, nextMonthStart)
        )
      )

    return rows.at(0) ?? {
      initialBalanceCents: 0,
      totalIncomeCents: 0,
      totalExpenseCents: 0,
    }
  })

export const getDashboardData = createServerFn({ method: "GET" })
  .inputValidator(dashboardInputSchema)
  .handler(async ({ data }): Promise<DashboardData> => {
    const session = await getSession()
    if (!session) {
      setResponseStatus(401)
      throw new Error("Unauthorized")
    }

    const { month, monthStart, nextMonthStart } = getMonthBounds(data?.month)

    const [totalsRows, monthTransactions, countRows] = await Promise.all([
      db
        .select({
          initialBalanceCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then -${transactions.valueInCents} else 0 end), 0)`.mapWith(
            Number
          ),
          totalIncomeCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
            Number
          ),
          totalExpenseCents: sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
            Number
          ),
        })
        .from(transactions)
        .where(
          and(
            eq(transactions.userId, session.user.id),
            lt(transactions.transactionDate, nextMonthStart)
          )
        ),
      db
        .select()
        .from(transactions)
        .where(
          and(
            eq(transactions.userId, session.user.id),
            gte(transactions.transactionDate, monthStart),
            lt(transactions.transactionDate, nextMonthStart)
          )
        )
        .orderBy(desc(transactions.transactionDate), desc(transactions.createdAt)),
      db
        .select({ total: count() })
        .from(transactions)
        .where(eq(transactions.userId, session.user.id)),
    ])

    return {
      month,
      totals: totalsRows.at(0) ?? {
        initialBalanceCents: 0,
        totalIncomeCents: 0,
        totalExpenseCents: 0,
      },
      monthTransactions,
      totalTransactionCount: Number(countRows.at(0)?.total ?? 0),
    }
  })
