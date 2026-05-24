import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createJournalEntry,
  deleteJournalEntry,
  getJournalEntries,
  getWorkTypes,
  updateJournalEntry,
  type CreateJournalEntryPayload,
  type JournalFilters,
  type UpdateJournalEntryPayload,
} from '../api/journal'

export function useWorkTypes() {
  return useQuery({
    queryKey: ['work-types'],
    queryFn: getWorkTypes,
    staleTime: 5 * 60 * 1000,
  })
}

export function useJournalEntries(
  filters: JournalFilters,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: ['journal', filters],
    queryFn: () => getJournalEntries(filters),
    staleTime: 30 * 1000,
    enabled: options?.enabled ?? true,
  })
}

export function useCreateJournalEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: CreateJournalEntryPayload) =>
      createJournalEntry(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['journal'] })
    },
  })
}

export function useUpdateJournalEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number
      payload: UpdateJournalEntryPayload
    }) => updateJournalEntry(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['journal'] })
    },
  })
}

export function useDeleteJournalEntry() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => deleteJournalEntry(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['journal'] })
    },
  })
}
