import { z } from 'zod'

export const updateCurrencySettingsSchema = z.object({
  currency: z.string().length(3), // ISO code
  currency_display: z.enum(['symbol_before', 'symbol_after', 'code_before', 'code_after']),
  decimal_separator: z.enum(['.', ',']),
  thousand_separator: z.enum([',', '.', ' ', '']),
  decimal_places: z.number().int().min(0).max(4),
})

export type UpdateCurrencySettingsInput = z.infer<typeof updateCurrencySettingsSchema>
