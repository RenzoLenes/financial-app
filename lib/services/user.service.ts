import { prisma } from '@/lib/prisma'
import type { UpdateProfileInput } from '@/lib/validations/user'
import type { UpdateCurrencySettingsInput } from '@/lib/validations/currency'
import type { UpdateLanguageSettingsInput } from '@/lib/validations/language'

export class UserService {
  /**
   * Get user by ID
   */
  static async getUserById(userId: string) {
    return await prisma.user.findUnique({
      where: { id: userId },
    })
  }

  /**
   * Get user by email
   */
  static async getUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    })
  }

  /**
   * Update user profile
   */
  static async updateProfile(userId: string, data: UpdateProfileInput) {
    return await prisma.user.update({
      where: { id: userId },
      data,
    })
  }

  /**
   * Update user avatar
   */
  static async updateAvatar(userId: string, avatarUrl: string) {
    return await prisma.user.update({
      where: { id: userId },
      data: { avatar_url: avatarUrl },
    })
  }

  /**
   * Update currency settings
   */
  static async updateCurrencySettings(userId: string, data: UpdateCurrencySettingsInput) {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        currency: data.currency,
        currency_display: data.currency_display,
        decimal_separator: data.decimal_separator,
        thousand_separator: data.thousand_separator,
        decimal_places: data.decimal_places,
      }
    })
  }

  /**
   * Update language settings
   */
  static async updateLanguageSettings(userId: string, data: UpdateLanguageSettingsInput) {
    return await prisma.user.update({
      where: { id: userId },
      data: {
        language: data.language,
        date_format: data.date_format,
        time_format: data.time_format,
        first_day_of_week: data.first_day_of_week,
      }
    })
  }

  /**
   * Create user (for auth callbacks)
   */
  static async createUser(data: { id: string; email: string; name?: string; avatar_url?: string }) {
    return await prisma.user.create({
      data,
    })
  }
}
