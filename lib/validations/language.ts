import { z } from 'zod'

export const updateLanguageSettingsSchema = z.object({
  language: z.string().min(2).max(5), // ISO code: "en", "es", "en-US"
  date_format: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']),
  time_format: z.enum(['12h', '24h']),
  first_day_of_week: z.number().int().min(0).max(6), // 0=Sunday, 6=Saturday
})

export type UpdateLanguageSettingsInput = z.infer<typeof updateLanguageSettingsSchema>
