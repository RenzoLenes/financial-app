import { z } from 'zod'

export const createCardSchema = z.object({
  name: z.string().min(1, 'Card name is required').max(50),
  last4: z.string().length(4, 'Must be 4 digits').regex(/^\d+$/, 'Must be numeric'),
  holder: z.string().min(1, 'Card holder name is required'),
  expiry: z.string().regex(/^\d{2}\/\d{2}$/, 'Must be in MM/YY format'),
  credit_limit: z.number().int().nonnegative().default(0), // Permite 0 para tarjetas de débito
  brand: z.enum(['visa', 'mastercard', 'amex']),
  card_type: z.enum(['credit', 'debit']).default('credit'),
  gradient: z.string(),
  currency: z.string().min(3).max(3).default('USD'), // Código de moneda ISO 4217 (USD, EUR, PEN, etc.)
}).refine(
  (data) => {
    // Si es tarjeta de crédito, credit_limit debe ser > 0
    if (data.card_type === 'credit' && data.credit_limit <= 0) {
      return false
    }
    return true
  },
  {
    message: 'Credit cards must have a positive credit limit',
    path: ['credit_limit'],
  }
)

export const updateCardSchema = createCardSchema.partial()

export const updateCardStatusSchema = z.object({
  status: z.enum(['active', 'frozen', 'blocked']),
})

export type CreateCardInput = z.infer<typeof createCardSchema>
export type UpdateCardInput = z.infer<typeof updateCardSchema>
export type UpdateCardStatusInput = z.infer<typeof updateCardStatusSchema>
