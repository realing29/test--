import { format, parseISO } from 'date-fns'
import { ru } from 'date-fns/locale'
import type { JournalEntry } from '../api/journal'

interface JournalTableProps {
  entries: JournalEntry[]
  isLoading: boolean
  hasActiveFilters?: boolean
  onEdit: (entry: JournalEntry) => void
  onDelete: (entry: JournalEntry) => void
}

export function JournalTable({
  entries,
  isLoading,
  hasActiveFilters = false,
  onEdit,
  onDelete,
}: JournalTableProps) {
  if (isLoading) {
    return (
      <div
        className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500"
        role="status"
        aria-live="polite"
      >
        Загрузка записей...
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <p className="text-sm font-medium text-slate-700">
          {hasActiveFilters
            ? 'По выбранным фильтрам записей не найдено'
            : 'Записей пока нет'}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {hasActiveFilters
            ? 'Попробуйте изменить период или сбросить фильтры'
            : 'Добавьте первую запись в журнал'}
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <caption className="sr-only">Журнал выполненных работ</caption>
        <thead className="bg-slate-50">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Дата
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Вид работ
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Объём
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Исполнитель
            </th>
            <th
              scope="col"
              className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Действия
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {entries.map((entry) => (
            <tr key={entry.id} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">
                {format(parseISO(entry.date.slice(0, 10)), 'd MMMM yyyy', {
                  locale: ru,
                })}
              </td>
              <td className="px-4 py-3 text-sm text-slate-900">
                {entry.workType.name}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-900">
                {Number(entry.volume)} {entry.workType.unit}
              </td>
              <td className="px-4 py-3 text-sm text-slate-900">
                {entry.executorName}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right text-sm">
                <button
                  type="button"
                  onClick={() => onEdit(entry)}
                  className="mr-2 rounded-md px-2 py-1 text-blue-600 hover:bg-blue-50"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(entry)}
                  className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50"
                >
                  Удалить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
