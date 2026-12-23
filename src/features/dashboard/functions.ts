import { createServerFn } from "@tanstack/react-start"
import { setResponseStatus } from "@tanstack/react-start/server"
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm"
import * as v from "valibot"
import type { Transaction } from "@/features/transactions/types"
import { db } from "@/core/server/db"
import { transactions } from "@/core/server/schema"
import { getMonthBounds } from "@/features/dashboard/date-utils"
import { getSession } from "@/core/auth-functions"
import { TransactionType } from "@/features/transactions/types"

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
        initialBalanceCents:
          sql<number>`coalesce(sum(case when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then -${transactions.valueInCents} else 0 end), 0)`.mapWith(
            Number
          ),
        totalIncomeCents:
          sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
            Number
          ),
        totalExpenseCents:
          sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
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

    return (
      rows.at(0) ?? {
        initialBalanceCents: 0,
        totalIncomeCents: 0,
        totalExpenseCents: 0,
      }
    )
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
          initialBalanceCents:
            sql<number>`coalesce(sum(case when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} when ${transactions.transactionDate} < ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then -${transactions.valueInCents} else 0 end), 0)`.mapWith(
              Number
            ),
          totalIncomeCents:
            sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.INCOME} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
              Number
            ),
          totalExpenseCents:
            sql<number>`coalesce(sum(case when ${transactions.transactionDate} >= ${monthStart} and ${transactions.type} = ${TransactionType.EXPENSE} then ${transactions.valueInCents} else 0 end), 0)`.mapWith(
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
        .orderBy(
          desc(transactions.transactionDate),
          desc(transactions.createdAt)
        ),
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
