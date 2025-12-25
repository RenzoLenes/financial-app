import { z } from 'zod'

export const createTransactionSchema = z.object({
  card_id: z.string().optional().nullable(),
  description: z.string().min(1, 'Description is required').max(200),
  category: z.string().min(1, 'Category is required'),
  amount: z.number().int().positive('Amount must be positive'),
  type: z.enum(['income', 'expense']),
  date: z.date(), // ISO date string
  icon: z.string(),
  notes: z.string().max(500).optional().nullable(),
})

export const updateTransactionSchema = createTransactionSchema.partial()

export const transactionFiltersSchema = z.object({
  card_id: z.string(),
  category: z.string().optional(),
  type: z.enum(['income', 'expense']).optional(),
  status: z.enum(['completed', 'pending', 'failed']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  search: z.string().optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(100).default(10),
})

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>
export type TransactionFilters = z.infer<typeof transactionFiltersSchema>
