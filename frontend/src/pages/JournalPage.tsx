import { useMemo, useState } from 'react'
import type { JournalEntry, JournalFilters } from '../api/journal'
import { DeleteConfirmDialog } from '../components/DeleteConfirmDialog'
import { EntryFormDialog } from '../components/EntryFormDialog'
import { JournalFiltersBar } from '../components/JournalFiltersBar'
import { JournalPagination } from '../components/JournalPagination'
import { JournalTable } from '../components/JournalTable'
import { Button } from '../components/ui/Button'
import {
  useCreateJournalEntry,
  useDeleteJournalEntry,
  useJournalEntries,
  useUpdateJournalEntry,
  useWorkTypes,
} from '../hooks/useJournal'
import type { EntryFormValues } from '../schemas/entry-form'
import { getDateRangeError } from '../utils/date-filters'

const defaultFilters: JournalFilters = {
  sort: 'date:desc',
  page: 1,
  limit: 20,
}

export function JournalPage() {
  const [filters, setFilters] = useState<JournalFilters>(defaultFilters)
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)
  const [deletingEntry, setDeletingEntry] = useState<JournalEntry | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const dateRangeError = useMemo(() => getDateRangeError(filters), [filters])
  const filtersAreValid = !dateRangeError

  const workTypesQuery = useWorkTypes()
  const journalQuery = useJournalEntries(filters, { enabled: filtersAreValid })
  const createMutation = useCreateJournalEntry()
  const updateMutation = useUpdateJournalEntry()
  const deleteMutation = useDeleteJournalEntry()

  const handleOpenCreate = () => {
    setEditingEntry(null)
    setFormError(null)
    setFormOpen(true)
  }

  const handleEdit = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setFormError(null)
    setFormOpen(true)
  }

  const handleFormSubmit = async (values: EntryFormValues) => {
    setFormError(null)

    try {
      if (editingEntry) {
        await updateMutation.mutateAsync({
          id: editingEntry.id,
          payload: values,
        })
      } else {
        await createMutation.mutateAsync(values)
      }
      setFormOpen(false)
      setEditingEntry(null)
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Не удалось сохранить запись',
      )
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingEntry) return

    setDeleteError(null)

    try {
      await deleteMutation.mutateAsync(deletingEntry.id)
      setDeletingEntry(null)
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : 'Не удалось удалить запись',
      )
    }
  }

  const entries = filtersAreValid ? (journalQuery.data?.data ?? []) : []
  const meta = journalQuery.data?.meta
  const hasActiveFilters =
    Boolean(filters.dateFrom) ||
    Boolean(filters.dateTo) ||
    filters.sort !== 'date:desc'

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Журнал работ
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Учёт выполненных работ на строительном объекте
            </p>
          </div>
          <Button variant="primary" onClick={handleOpenCreate}>
            Добавить запись
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 px-4 py-6">
        <JournalFiltersBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(defaultFilters)}
        />

        {journalQuery.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {journalQuery.error.message}
          </div>
        )}

        {workTypesQuery.error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {workTypesQuery.error.message}
          </div>
        )}

        <JournalTable
          entries={entries}
          isLoading={journalQuery.isLoading && filtersAreValid}
          hasActiveFilters={hasActiveFilters}
          onEdit={handleEdit}
          onDelete={(entry) => {
            setDeleteError(null)
            setDeletingEntry(entry)
          }}
        />

        {meta && filtersAreValid && (
          <JournalPagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            onPageChange={(page) => setFilters({ ...filters, page })}
          />
        )}
      </main>

      <EntryFormDialog
        open={formOpen}
        entry={editingEntry}
        workTypes={workTypesQuery.data ?? []}
        isLoadingWorkTypes={workTypesQuery.isLoading}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        submitError={formError}
        onClose={() => {
          setFormOpen(false)
          setEditingEntry(null)
          setFormError(null)
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmDialog
        entry={deletingEntry}
        isDeleting={deleteMutation.isPending}
        deleteError={deleteError}
        onClose={() => {
          setDeletingEntry(null)
          setDeleteError(null)
        }}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
