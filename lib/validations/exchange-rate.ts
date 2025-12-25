import { z } from 'zod'

export const setExchangeRateSchema = z.object({
  from_currency: z.string().length(3, 'Currency code must be 3 characters'),
  to_currency: z.string().length(3, 'Currency code must be 3 characters'),
  rate: z.number()
    .positive('Rate must be positive')
    .max(1000000, 'Rate seems too high')
    .refine(
      (val) => {
        // Verificar que no sea un número extremadamente pequeño
        return val >= 0.000001
      },
      { message: 'Rate seems too low' }
    )
})

export const deleteExchangeRateSchema = z.object({
  from_currency: z.string().length(3),
  to_currency: z.string().length(3),
})

export type SetExchangeRateInput = z.infer<typeof setExchangeRateSchema>
export type DeleteExchangeRateInput = z.infer<typeof deleteExchangeRateSchema>
