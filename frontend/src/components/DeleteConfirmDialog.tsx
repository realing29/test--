import { useId, type MouseEvent } from 'react'
import type { JournalEntry } from '../api/journal'
import { useDialog } from '../hooks/useDialog'

interface DeleteConfirmDialogProps {
  entry: JournalEntry | null
  isDeleting: boolean
  deleteError?: string | null
  onClose: () => void
  onConfirm: () => void
}

export function DeleteConfirmDialog({
  entry,
  isDeleting,
  deleteError,
  onClose,
  onConfirm,
}: DeleteConfirmDialogProps) {
  const titleId = useId()
  const dialogRef = useDialog(Boolean(entry), onClose)

  if (!entry) return null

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
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id={titleId} className="text-lg font-semibold text-slate-900">
          Удалить запись?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Будет удалена запись «{entry.workType.name}» от{' '}
          {entry.date.slice(0, 10)}. Это действие нельзя отменить.
        </p>

        {deleteError && (
          <div
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {deleteError}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
      </div>
    </div>
  )
}
