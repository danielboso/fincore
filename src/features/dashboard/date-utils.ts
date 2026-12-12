export function parseMonthString(month: string): { year: number; monthIndex: number } {
  const [yearStr, monthStr] = month.split("-")
  const year = Number(yearStr)
  const monthNum = Number(monthStr)

  if (!Number.isFinite(year) || !Number.isFinite(monthNum) || monthNum < 1 || monthNum > 12) {
    const now = new Date()
    return { year: now.getFullYear(), monthIndex: now.getMonth() }
  }

  return { year, monthIndex: monthNum - 1 }
}

export function shiftMonth(month: string, delta: number): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

export function formatMonthTitle(month: string, locale: string): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex, 1)
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(date)
  const capitalized = monthName.charAt(0).toUpperCase() + monthName.slice(1)
  return `${capitalized}, ${year}`
}

export function formatMonthName(month: string, locale: string): string {
  const { year, monthIndex } = parseMonthString(month)
  const date = new Date(year, monthIndex, 1)
  const monthName = new Intl.DateTimeFormat(locale, { month: "long" }).format(date)
  return monthName.charAt(0).toUpperCase() + monthName.slice(1)
}

export function formatShortDayMonth(isoDate: string, locale: string): string {
  const [yearStr, monthStr, dayStr] = isoDate.split("-")
  const year = Number(yearStr)
  const monthIndex = Number(monthStr) - 1
  const day = Number(dayStr)

  if (!Number.isFinite(year) || !Number.isFinite(monthIndex) || !Number.isFinite(day)) {
    return isoDate
  }

  const date = new Date(year, monthIndex, day)
  const shortMonth = new Intl.DateTimeFormat(locale, { month: "short" })
    .format(date)
    .replace(".", "")
  const capitalizedMonth = shortMonth.charAt(0).toUpperCase() + shortMonth.slice(1)
  return `${String(day).padStart(2, "0")} ${capitalizedMonth}`
}
