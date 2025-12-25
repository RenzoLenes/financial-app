import { prisma } from '@/lib/prisma'
import type { UpdateNotificationSettingsInput } from '@/lib/validations/notification'

export class NotificationService {
  /**
   * Get user notification settings
   */
  static async getSettings(userId: string) {
    let settings = await prisma.notificationSettings.findUnique({
      where: { user_id: userId }
    })

    // Create default settings if not exist
    if (!settings) {
      settings = await prisma.notificationSettings.create({
        data: { user_id: userId }
      })
    }

    return settings
  }

  /**
   * Update notification settings
   */
  static async updateSettings(userId: string, data: UpdateNotificationSettingsInput) {
    return await prisma.notificationSettings.upsert({
      where: { user_id: userId },
      update: data,
      create: {
        user_id: userId,
        ...data
      }
    })
  }

  /**
   * Send email notification (básico - placeholder)
   */
  static async sendEmail(to: string, subject: string, html: string) {
    // TODO: Implementar con servicio de email (Resend, SendGrid, etc.)
    // Por ahora solo log
    console.log('Email sent:', { to, subject })
  }
}
