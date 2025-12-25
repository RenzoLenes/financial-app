/**
 * DTO para actualización de configuración de notificaciones
 * Todos los campos son opcionales para permitir updates parciales
 */
export interface NotificationSettingsDTO {
  // Transacciones
  notify_new_income?: boolean
  notify_new_income_min?: number
  notify_income_weekdays_only?: boolean

  notify_new_expense?: boolean
  notify_new_expense_min?: number
  notify_expense_categories?: string // JSON string array

  notify_large_expense?: boolean
  large_expense_threshold?: number

  // Cuenta
  notify_low_balance?: boolean
  low_balance_thresholds?: string // JSON object { cardId: threshold }
  notify_card_added?: boolean
  notify_card_removed?: boolean

  // Seguridad
  notify_new_login?: boolean
  notify_password_change?: boolean
  notify_email_change?: boolean
  notify_profile_update?: boolean

  // Resúmenes
  weekly_digest_enabled?: boolean
  weekly_digest_day?: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
  weekly_digest_time?: string // HH:MM format

  monthly_digest_enabled?: boolean
  monthly_digest_day?: number // 1-28
  monthly_digest_time?: string // HH:MM format
  monthly_digest_include_pdf?: boolean

  // Sistema
  notify_app_updates?: boolean
  notify_only_important?: boolean
  notify_export_reminders?: boolean
}

/**
 * Interface para umbrales de saldo bajo por tarjeta
 * Estructura: { cardId: threshold }
 */
export interface LowBalanceThresholds {
  [cardId: string]: number
}

/**
 * Type para categorías de gastos a notificar
 */
export type ExpenseCategories = string[]

/**
 * Días de la semana válidos para digest semanal
 */
export type WeekDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'

/**
 * Interface completa de NotificationSettings (read-only desde BD)
 */
export interface NotificationSettings extends NotificationSettingsDTO {
  id: string
  user_id: string
  created_at: Date
  updated_at: Date
}
