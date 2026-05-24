import { z } from 'zod'

export const workTypeSchema = z.object({
  id: z.number(),
  name: z.string(),
  unit: z.string(),
})

export const journalEntrySchema = z.object({
  id: z.number(),
  date: z.string(),
  workTypeId: z.number(),
  volume: z.string(),
  executorName: z.string(),
  createdAt: z.string(),
  workType: workTypeSchema,
})

export const journalListResponseSchema = z.object({
  data: z.array(journalEntrySchema),
  meta: z.object({
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
  }),
})

export const deleteResponseSchema = z.object({
  success: z.boolean(),
})
