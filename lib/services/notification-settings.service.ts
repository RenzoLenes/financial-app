import { prisma } from '@/lib/prisma'
import type { NotificationSettingsDTO } from '@/lib/interfaces/notification-settings.interface'

export class NotificationSettingsService {
  /**
   * Get notification settings for a user
   * Creates default settings if they don't exist
   */
  static async getSettings(userId: string) {
    let settings = await prisma.notificationSettings.findUnique({
      where: { user_id: userId },
    })

    // Create default settings if they don't exist
    if (!settings) {
      settings = await this.createDefaultSettings(userId)
    }

    return settings
  }

  /**
   * Create default notification settings for a new user
   */
  static async createDefaultSettings(userId: string) {
    return await prisma.notificationSettings.create({
      data: {
        user_id: userId,
        // Defaults are set in the Prisma schema
      },
    })
  }

  /**
   * Update notification settings
   */
  static async updateSettings(
    userId: string,
    data: NotificationSettingsDTO
  ) {
    // Ensure settings exist
    await this.getSettings(userId)

    return await prisma.notificationSettings.update({
      where: { user_id: userId },
      data,
    })
  }

  /**
   * Check if a notification type is enabled for a user
   */
  static async isNotificationEnabled(
    userId: string,
    notificationType: keyof NotificationSettingsDTO
  ): Promise<boolean> {
    const settings = await this.getSettings(userId)
    return (settings[notificationType] as boolean) ?? true
  }

  /**
   * Get threshold for large expense notifications
   */
  static async getLargeExpenseThreshold(userId: string): Promise<number> {
    const settings = await this.getSettings(userId)
    return settings.large_expense_threshold || 1000
  }

  /**
   * Get low balance thresholds for all cards
   */
  static async getLowBalanceThresholds(
    userId: string
  ): Promise<Record<string, number>> {
    const settings = await this.getSettings(userId)
    try {
      return JSON.parse(settings.low_balance_thresholds || '{}')
    } catch {
      return {}
    }
  }

  /**
   * Get expense categories to notify
   */
  static async getExpenseCategories(userId: string): Promise<string[]> {
    const settings = await this.getSettings(userId)
    try {
      return JSON.parse(settings.notify_expense_categories || '[]')
    } catch {
      return []
    }
  }

  /**
   * Check if today is a weekday (Monday-Friday)
   */
  static isWeekday(): boolean {
    const day = new Date().getDay()
    return day >= 1 && day <= 5 // 0 = Sunday, 6 = Saturday
  }

  /**
   * Check if amount exceeds minimum threshold
   */
  static exceedsMinimum(amount: number, minimum: number): boolean {
    return amount >= minimum
  }

  /**
   * Check if user should be notified for a new income transaction
   */
  static async shouldNotifyIncome(
    userId: string,
    amount: number
  ): Promise<boolean> {
    const settings = await this.getSettings(userId)

    if (!settings.notify_new_income) return false

    // Check minimum threshold
    if (amount < settings.notify_new_income_min) return false

    // Check weekdays only
    if (settings.notify_income_weekdays_only && !this.isWeekday()) {
      return false
    }

    return true
  }

  /**
   * Check if user should be notified for a new expense transaction
   */
  static async shouldNotifyExpense(
    userId: string,
    amount: number,
    category?: string
  ): Promise<boolean> {
    const settings = await this.getSettings(userId)

    if (!settings.notify_new_expense) return false

    // Check minimum threshold
    if (amount < settings.notify_new_expense_min) return false

    // Check category filter
    if (category) {
      const categories = await this.getExpenseCategories(userId)
      if (categories.length > 0 && !categories.includes(category)) {
        return false
      }
    }

    return true
  }

  /**
   * Check if expense is considered "large" and should trigger alert
   */
  static async shouldNotifyLargeExpense(
    userId: string,
    amount: number
  ): Promise<boolean> {
    const settings = await this.getSettings(userId)

    // Large expense notifications are always enabled for security
    return amount >= settings.large_expense_threshold
  }

  /**
   * Check if card balance is low and should trigger alert
   */
  static async shouldNotifyLowBalance(
    userId: string,
    cardId: string,
    currentBalance: number
  ): Promise<boolean> {
    const settings = await this.getSettings(userId)

    if (!settings.notify_low_balance) return false

    const thresholds = await this.getLowBalanceThresholds(userId)
    const threshold = thresholds[cardId]

    if (!threshold) return false

    return currentBalance <= threshold
  }
}
