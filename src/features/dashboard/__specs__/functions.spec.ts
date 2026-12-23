import { beforeEach, describe, expect, it, vi } from "vitest"
import { setResponseStatus } from "@tanstack/react-start/server"
import { getDashboardData } from "../functions"
import {
  formatMonthName,
  formatShortDayMonth,
  getMonthBounds,
  shiftMonth,
} from "../date-utils"
import { getSession } from "@/core/auth-functions"

const { mockOrderBy, mockWhere } = vi.hoisted(() => ({
  mockOrderBy: vi.fn().mockResolvedValue([]),
  mockWhere: vi.fn(),
}))

vi.mock("@/core/server/db", () => ({
  db: {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: mockWhere,
      })),
    })),
  },
}))

vi.mock("@/core/auth-functions", () => ({
  getSession: vi.fn(),
}))

vi.mock("@tanstack/react-start", () => ({
  createServerFn: vi.fn().mockImplementation(() => ({
    inputValidator: vi.fn().mockReturnThis(),
    handler: vi.fn().mockImplementation((handler) => {
      return (args?: { data?: unknown }) => handler(args ?? {})
    }),
  })),
}))

vi.mock("@tanstack/react-start/server", () => ({
  setResponseStatus: vi.fn(),
}))

describe("Dashboard utilities and server functions", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("getMonthBounds", () => {
    it("computes month start and next month start for valid YYYY-MM", () => {
      expect(getMonthBounds("2026-10")).toEqual({
        month: "2026-10",
        monthStart: "2026-10-01",
        nextMonthStart: "2026-11-01",
      })
    })

    it("rolls over year boundary from December to January", () => {
      expect(getMonthBounds("2026-12")).toEqual({
        month: "2026-12",
        monthStart: "2026-12-01",
        nextMonthStart: "2027-01-01",
      })
    })
  })

  describe("date-utils", () => {
    it("shifts months across year boundaries", () => {
      expect(shiftMonth("2026-01", -1)).toBe("2025-12")
      expect(shiftMonth("2026-12", 1)).toBe("2027-01")
    })

    it("formats month name and short day-month labels", () => {
      expect(formatMonthName("2026-10", "pt-BR")).toBe("Outubro")
      expect(formatShortDayMonth("2026-10-28", "pt-BR")).toContain("28")
    })
  })

  describe("getDashboardData", () => {
    it("throws 401 Unauthorized when session is missing", async () => {
      vi.mocked(getSession).mockResolvedValue(null)

      await expect(
        getDashboardData({ data: { month: "2026-10" } })
      ).rejects.toThrow("Unauthorized")
      expect(setResponseStatus).toHaveBeenCalledWith(401)
    })

    it("returns dashboard data when authenticated", async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: "user-1", username: "daniel", name: "Daniel Boso" },
        session: { id: "sess-1", expiresAt: new Date(Date.now() + 60_000) },
      })

      mockWhere
        .mockResolvedValueOnce([
          {
            initialBalanceCents: 845000,
            totalIncomeCents: 1250000,
            totalExpenseCents: 682000,
          },
        ])
        .mockReturnValueOnce({ orderBy: mockOrderBy })
        .mockResolvedValueOnce([{ total: 12 }])

      const result = await getDashboardData({ data: { month: "2026-10" } })

      expect(result).toEqual({
        month: "2026-10",
        totals: {
          initialBalanceCents: 845000,
          totalIncomeCents: 1250000,
          totalExpenseCents: 682000,
        },
        monthTransactions: [],
        totalTransactionCount: 12,
      })
    })
  })
})
