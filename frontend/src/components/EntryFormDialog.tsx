import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useId, type MouseEvent } from 'react'
import { useForm } from 'react-hook-form'
import type { JournalEntry, WorkType } from '../api/journal'
import { useDialog } from '../hooks/useDialog'
import {
  entryFormSchema,
  type EntryFormValues,
} from '../schemas/entry-form'

interface EntryFormDialogProps {
  open: boolean
  entry?: JournalEntry | null
  workTypes: WorkType[]
  isLoadingWorkTypes: boolean
  isSubmitting: boolean
  submitError?: string | null
  onClose: () => void
  onSubmit: (values: EntryFormValues) => void
}

export function EntryFormDialog({
  open,
  entry,
  workTypes,
  isLoadingWorkTypes,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
}: EntryFormDialogProps) {
  const titleId = useId()
  const dialogRef = useDialog(open, onClose)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(entryFormSchema),
    defaultValues: {
      date: new Date().toISOString().slice(0, 10),
      workTypeId: workTypes[0]?.id ?? 0,
      volume: 1,
      executorName: '',
    },
  })

  useEffect(() => {
    if (!open) return

    if (entry) {
      reset({
        date: entry.date.slice(0, 10),
        workTypeId: entry.workTypeId,
        volume: Number(entry.volume),
        executorName: entry.executorName,
      })
      return
    }

    reset({
      date: new Date().toISOString().slice(0, 10),
      workTypeId: workTypes[0]?.id ?? 0,
      volume: 1,
      executorName: '',
    })
  }, [entry, open, reset, workTypes])

  if (!open) return null

  const handleOverlayClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={handleOverlayClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">
            {entry ? 'Редактирование записи' : 'Новая запись'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-md px-2 py-1 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {isLoadingWorkTypes && (
          <p className="mb-4 text-sm text-slate-500" role="status">
            Загрузка справочника видов работ...
          </p>
        )}

        {!isLoadingWorkTypes && workTypes.length === 0 && (
          <p className="mb-4 text-sm text-amber-700" role="status">
            Справочник видов работ пуст. Добавление записи недоступно.
          </p>
        )}

        {submitError && (
          <div
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {submitError}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Дата выполнения
            </span>
            <input
              type="date"
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? 'date-error' : undefined}
              {...register('date')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.date && (
              <span id="date-error" className="mt-1 block text-red-600">
                {errors.date.message}
              </span>
            )}
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              Вид работ
            </span>
            <select
              aria-invalid={Boolean(errors.workTypeId)}
              aria-describedby={
                errors.workTypeId ? 'workTypeId-error' : undefined
              }
              {...register('workTypeId', { valueAsNumber: true })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {workTypes.map((workType) => (
                <option key={workType.id} value={workType.id}>
                  {workType.name} ({workType.unit})
                </option>
              ))}
            </select>
            {errors.workTypeId && (
              <span id="workTypeId-error" className="mt-1 block text-red-600">
                {errors.workTypeId.message}
              </span>
            )}
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">Объём</span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              aria-invalid={Boolean(errors.volume)}
              aria-describedby={errors.volume ? 'volume-error' : undefined}
              {...register('volume', { valueAsNumber: true })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.volume && (
              <span id="volume-error" className="mt-1 block text-red-600">
                {errors.volume.message}
              </span>
            )}
          </label>

          <label className="block text-sm">
            <span className="mb-1 block font-medium text-slate-700">
              ФИО исполнителя
            </span>
            <input
              type="text"
              placeholder="Иванов Иван Иванович"
              aria-invalid={Boolean(errors.executorName)}
              aria-describedby={
                errors.executorName ? 'executorName-error' : undefined
              }
              {...register('executorName')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
            {errors.executorName && (
              <span id="executorName-error" className="mt-1 block text-red-600">
                {errors.executorName.message}
              </span>
            )}
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isSubmitting || workTypes.length === 0}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
