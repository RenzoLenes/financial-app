import { z } from 'zod'

// Schema de validación para NotificationSettings (todos los campos son opcionales en updates)
export const updateNotificationSettingsSchema = z.object({
  // Transacciones
  notify_new_income: z.boolean().optional(),
  notify_new_income_min: z.number().min(0).optional(),
  notify_income_weekdays_only: z.boolean().optional(),

  notify_new_expense: z.boolean().optional(),
  notify_new_expense_min: z.number().min(0).optional(),
  notify_expense_categories: z.string().optional(), // JSON string array

  notify_large_expense: z.boolean().optional(),
  large_expense_threshold: z.number().min(0).optional(),

  // Cuenta
  notify_low_balance: z.boolean().optional(),
  low_balance_thresholds: z.string().optional(), // JSON object { cardId: threshold }
  notify_card_added: z.boolean().optional(),
  notify_card_removed: z.boolean().optional(),

  // Seguridad
  notify_new_login: z.boolean().optional(),
  notify_password_change: z.boolean().optional(),
  notify_email_change: z.boolean().optional(),
  notify_profile_update: z.boolean().optional(),

  // Resúmenes
  weekly_digest_enabled: z.boolean().optional(),
  weekly_digest_day: z.enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']).optional(),
  weekly_digest_time: z.string().regex(/^\d{2}:\d{2}$/).optional(), // HH:MM format

  monthly_digest_enabled: z.boolean().optional(),
  monthly_digest_day: z.number().min(1).max(28).optional(),
  monthly_digest_time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  monthly_digest_include_pdf: z.boolean().optional(),

  // Sistema
  notify_app_updates: z.boolean().optional(),
  notify_only_important: z.boolean().optional(),
  notify_export_reminders: z.boolean().optional(),
})

// DTO type
export type UpdateNotificationSettingsInput = z.infer<typeof updateNotificationSettingsSchema>

// Helper schemas for JSON fields
export const lowBalanceThresholdsSchema = z.record(z.string(), z.number().min(0))
export const expenseCategoriesSchema = z.array(z.string())
