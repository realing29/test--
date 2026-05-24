import type { JournalFilters } from '../api/journal'

export function applyDateFromChange(
  filters: JournalFilters,
  dateFrom: string | undefined,
): JournalFilters {
  const next: JournalFilters = { ...filters, dateFrom, page: 1 }

  if (dateFrom && next.dateTo && dateFrom > next.dateTo) {
    next.dateTo = dateFrom
  }

  return next
}

export function applyDateToChange(
  filters: JournalFilters,
  dateTo: string | undefined,
): JournalFilters {
  const next: JournalFilters = { ...filters, dateTo, page: 1 }

  if (dateTo && next.dateFrom && next.dateFrom > dateTo) {
    next.dateFrom = dateTo
  }

  return next
}

export function getDateRangeError(filters: JournalFilters): string | null {
  if (filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo) {
    return 'Дата «с» не может быть позже даты «по»'
  }
  return null
}
