import { prisma } from '@/lib/prisma'
import { createClient } from '@/lib/supabase/server'
import type { ChangePasswordInput } from '@/lib/validations/password'

export class PasswordService {
  /**
   * Change user password
   */
  static async changePassword(userId: string, data: ChangePasswordInput) {
    const supabase = await createClient()

    // Verify current password by attempting to sign in
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('User not authenticated')

    // Get user email
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true }
    })

    if (!dbUser) throw new Error('User not found')

    // Verify current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: dbUser.email,
      password: data.currentPassword,
    })

    if (signInError) throw new Error('Current password is incorrect')

    // Update password in Supabase Auth
    const { error: updateError } = await supabase.auth.updateUser({
      password: data.newPassword
    })

    if (updateError) throw new Error('Failed to update password')

    return { success: true }
  }
}
