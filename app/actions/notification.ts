'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { updateNotificationSettingsSchema } from '@/lib/validations/notification'
import { NotificationService } from '@/lib/services/notification.service'

export async function updateNotificationSettings(data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateNotificationSettingsSchema.parse(data)

    await NotificationService.updateSettings(user.id, validated)

    revalidatePath('/settings/notifications')

    return { success: true, message: 'Notification settings updated' }
  } catch (error: any) {
    console.error('Update notification settings error:', error)
    return { success: false, error: error.message || 'Failed to update settings' }
  }
}
