import type { JournalFilters } from '../api/journal'
import { applyDateFromChange, applyDateToChange } from '../utils/date-filters'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Select } from './ui/Select'

interface JournalFiltersBarProps {
  filters: JournalFilters
  onChange: (filters: JournalFilters) => void
  onReset: () => void
}

const sortOptions = [
  { value: 'date:desc', label: 'Сначала новые' },
  { value: 'date:asc', label: 'Сначала старые' },
]

export function JournalFiltersBar({
  filters,
  onChange,
  onReset,
}: JournalFiltersBarProps) {
  const hasActiveFilters =
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    filters.sort !== 'date:desc'

  return (
    <section
      aria-label="Фильтры журнала"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
            </svg>
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Фильтры</h2>
            <p className="text-xs text-slate-500">
              Период и порядок отображения записей
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            Сбросить
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Input
          label="Дата с"
          type="date"
          value={filters.dateFrom ?? ''}
          max={filters.dateTo || undefined}
          onChange={(event) =>
            onChange(
              applyDateFromChange(
                filters,
                event.target.value || undefined,
              ),
            )
          }
        />

        <Input
          label="Дата по"
          type="date"
          value={filters.dateTo ?? ''}
          min={filters.dateFrom || undefined}
          onChange={(event) =>
            onChange(
              applyDateToChange(filters, event.target.value || undefined),
            )
          }
        />

        <Select
          label="Сортировка"
          options={sortOptions}
          value={filters.sort ?? 'date:desc'}
          onChange={(event) =>
            onChange({
              ...filters,
              sort: event.target.value as JournalFilters['sort'],
              page: 1,
            })
          }
        />
      </div>
    </section>
  )
}
