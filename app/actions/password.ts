'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { changePasswordSchema } from '@/lib/validations/password'
import { PasswordService } from '@/lib/services/password.service'

export async function changePassword(data: unknown) {
  try {
    const user = await requireUser()
    const validated = changePasswordSchema.parse(data)

    await PasswordService.changePassword(user.id, validated)

    revalidatePath('/settings/password')

    return { success: true, message: 'Password updated successfully' }
  } catch (error: any) {
    console.error('Change password error:', error)
    return { success: false, error: error.message || 'Failed to change password' }
  }
}
