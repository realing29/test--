import { z } from 'zod'
import {
  deleteResponseSchema,
  journalEntrySchema,
  journalListResponseSchema,
  workTypeSchema,
} from './schemas'

export interface WorkType {
  id: number
  name: string
  unit: string
}

export interface JournalEntry {
  id: number
  date: string
  workTypeId: number
  volume: string
  executorName: string
  createdAt: string
  workType: WorkType
}

export interface JournalFilters {
  dateFrom?: string
  dateTo?: string
  sort?: 'date:asc' | 'date:desc'
  page?: number
  limit?: number
}

export interface JournalListResponse {
  data: JournalEntry[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}

export interface CreateJournalEntryPayload {
  date: string
  workTypeId: number
  volume: number
  executorName: string
}

export type UpdateJournalEntryPayload = Partial<CreateJournalEntryPayload>

const API_BASE = import.meta.env.VITE_API_URL ?? ''

async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  init?: RequestInit,
): Promise<T> {
  let response: Response

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
      ...init,
    })
  } catch {
    throw new Error('Не удалось подключиться к серверу')
  }

  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`
    try {
      const data = (await response.json()) as { message?: string | string[] }
      if (Array.isArray(data.message)) {
        message = data.message.join(', ')
      } else if (data.message) {
        message = data.message
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const json: unknown = await response.json()
  const parsed = schema.safeParse(json)

  if (!parsed.success) {
    throw new Error('Получен некорректный ответ сервера')
  }

  return parsed.data
}

export function getWorkTypes() {
  return request('/api/work-types', z.array(workTypeSchema))
}

export function getJournalEntries(filters: JournalFilters = {}) {
  const params = new URLSearchParams()
  if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
  if (filters.dateTo) params.set('dateTo', filters.dateTo)
  if (filters.sort) params.set('sort', filters.sort)
  if (filters.page) params.set('page', String(filters.page))
  if (filters.limit) params.set('limit', String(filters.limit))

  const query = params.toString()
  return request(
    `/api/journal${query ? `?${query}` : ''}`,
    journalListResponseSchema,
  )
}

export function createJournalEntry(payload: CreateJournalEntryPayload) {
  return request('/api/journal', journalEntrySchema, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateJournalEntry(
  id: number,
  payload: UpdateJournalEntryPayload,
) {
  return request(`/api/journal/${id}`, journalEntrySchema, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteJournalEntry(id: number) {
  return request(`/api/journal/${id}`, deleteResponseSchema, {
    method: 'DELETE',
  })
}
