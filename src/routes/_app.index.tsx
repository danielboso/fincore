import { useState } from "react"
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router"
import type { DashboardData } from "@/features/dashboard/functions"
import { getDashboardData } from "@/features/dashboard/functions"
import { getMonthBounds, shiftMonth } from "@/features/dashboard/date-utils"
import { DashboardHeader } from "@/features/dashboard/components/dashboard-header"
import { DashboardKpiGrid } from "@/features/dashboard/components/dashboard-kpi-grid"
import { DashboardMacroBar } from "@/features/dashboard/components/dashboard-macro-bar"
import { DashboardRecentLedger } from "@/features/dashboard/components/dashboard-recent-ledger"
import { TransactionModal } from "@/features/transactions/components/transaction-modal"

interface DashboardSearch {
  month?: string
}

function createEmptyDashboardData(month?: string): DashboardData {
  return {
    month: getMonthBounds(month).month,
    totals: {
      initialBalanceCents: 0,
      totalIncomeCents: 0,
      totalExpenseCents: 0,
    },
    monthTransactions: [],
    totalTransactionCount: 0,
  }
}

export const Route = createFileRoute("/_app/")({
  validateSearch: (search: Record<string, unknown>): DashboardSearch => ({
    month: typeof search.month === "string" ? search.month : undefined,
  }),
  loaderDeps: ({ search }) => ({ month: search.month }),
  loader: async ({ deps }) => {
    try {
      return await getDashboardData({ data: { month: deps.month } })
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
      return createEmptyDashboardData(deps.month)
    }
  },
  component: DashboardPage,
})

function DashboardPage() {
  const data = Route.useLoaderData()
  const navigate = useNavigate()
  const router = useRouter()
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleMonthChange = (delta: number) => {
    const nextMonth = shiftMonth(data.month, delta)
    navigate({ to: "/", search: { month: nextMonth } })
  }

  const handlePreviousMonth = () => {
    handleMonthChange(-1)
  }

  const handleNextMonth = () => {
    handleMonthChange(1)
  }

  const handleOpenCreateModal = () => {
    setIsModalOpen(true)
  }

  const handleTransactionSuccess = () => {
    router.invalidate()
  }

  return (
    <div className="flex flex-col gap-6">
      <DashboardHeader
        month={data.month}
        onPreviousMonth={handlePreviousMonth}
        onNextMonth={handleNextMonth}
        onNewTransaction={handleOpenCreateModal}
      />

      <DashboardKpiGrid
        month={data.month}
        totalIncomeCents={data.totals.totalIncomeCents}
        totalExpenseCents={data.totals.totalExpenseCents}
        initialBalanceCents={data.totals.initialBalanceCents}
      />

      <DashboardMacroBar
        month={data.month}
        transactions={data.monthTransactions}
        totalExpenseCents={data.totals.totalExpenseCents}
        totalIncomeCents={data.totals.totalIncomeCents}
      />

      <DashboardRecentLedger
        transactions={data.monthTransactions}
        totalTransactionCount={data.totalTransactionCount}
      />

      <TransactionModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={handleTransactionSuccess}
      />
    </div>
  )
}
