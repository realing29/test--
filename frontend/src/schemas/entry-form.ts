import { z } from 'zod'

const volumeSchema = z
  .number({ error: 'Укажите объём' })
  .positive('Объём должен быть больше 0')
  .refine(
    (value) => /^\d+(\.\d{1,2})?$/.test(value.toString()),
    'Не более 2 знаков после запятой',
  )

export const entryFormSchema = z.object({
  date: z.string().min(1, 'Укажите дату'),
  workTypeId: z.number().int().positive('Выберите вид работ'),
  volume: volumeSchema,
  executorName: z
    .string()
    .trim()
    .min(2, 'ФИО исполнителя должно содержать минимум 2 символа')
    .max(255, 'ФИО не должно превышать 255 символов'),
})

export type EntryFormValues = z.infer<typeof entryFormSchema>
