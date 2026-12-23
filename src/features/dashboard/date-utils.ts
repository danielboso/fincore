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

export function parseMonthString(month: string): {
  year: number
  monthIndex: number
} {
  const [yearPart, monthPart] = month.split("-")
  const year = Number(yearPart)
  const monthNumber = Number(monthPart)

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(monthNumber) ||
    monthNumber < 1 ||
    monthNumber > 12
  ) {
    const now = new Date()
    return { year: now.getFullYear(), monthIndex: now.getMonth() }
  }

  return { year, monthIndex: monthNumber - 1 }
}

export function shiftMonth(month: string, delta: number): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

export function formatMonthTitle(month: string, locale: string): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex, 1)
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(
    date
  )
  const capitalized = monthName.charAt(0).toUpperCase() + monthName.slice(1)
  return `${capitalized}, ${year}`
}

export function formatMonthName(month: string, locale: string): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex, 1)
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(
    date
  )
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

export function formatShortDayMonth(isoDate: string, locale: string): string {
  const [yearPart, monthPart, dayPart] = isoDate.split("-")
  const year = Number(yearPart)
  const monthIndex = Number(monthPart) - 1
  const day = Number(dayPart)

  if (
    !Number.isFinite(year) ||
    !Number.isFinite(monthIndex) ||
    !Number.isFinite(day)
  ) {
    return isoDate
  }

  const date = new Date(year, monthIndex, day)
  const shortMonth = new Intl.DateTimeFormat(locale, { month: "short" })
    .format(date)
    .replace(".", "")
  const capitalizedMonth =
    shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1)
  return `${String(day).padStart(2, "0")} ${capitalizedMonth}`
}
