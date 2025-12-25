'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { updateProfileSchema } from '@/lib/validations/user'
import { updateCurrencySettingsSchema } from '@/lib/validations/currency'
import { updateLanguageSettingsSchema } from '@/lib/validations/language'
import { UserService } from '@/lib/services'

export async function updateProfile(data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateProfileSchema.parse(data)

    await UserService.updateProfile(user.id, validated)

    revalidatePath('/settings')
    return { success: true, message: 'Profile updated successfully' }
  } catch (error) {
    console.error('Update profile error:', error)
    return { success: false, error: 'Failed to update profile' }
  }
}

export async function updateAvatar(avatarUrl: string) {
  try {
    const user = await requireUser()

    await UserService.updateAvatar(user.id, avatarUrl)

    revalidatePath('/settings')
    return { success: true, message: 'Avatar updated successfully' }
  } catch (error: any) {
    return { success: false, error: error.message || 'Failed to update avatar' }
  }
}

export async function removeAvatar() {
  try {
    const user = await requireUser()

    // Obtener URL actual del avatar
    const currentUser = await UserService.getUserById(user.id)

    if (currentUser?.avatar_url) {
      // Eliminar archivo del storage
      const { createClient } = await import('@/lib/supabase/server')
      const { extractStoragePathFromUrl } = await import('@/lib/utils/storage')

      const supabase = await createClient()
      const avatarPath = extractStoragePathFromUrl(currentUser.avatar_url)


      if (avatarPath) {
        const { error: deleteError } = await supabase.storage
          .from('avatars')
          .remove([avatarPath])

        if (deleteError) {
          console.error('Error al eliminar avatar:', deleteError)
        }
      }
    }

    // Actualizar DB para remover URL
    await UserService.updateAvatar(user.id, '')

    revalidatePath('/settings')
    return { success: true, message: 'Avatar removed successfully' }
  } catch (error: any) {
    console.error('Error en removeAvatar:', error)
    return { success: false, error: error.message || 'Failed to remove avatar' }
  }
}

export async function updateCurrencySettings(data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateCurrencySettingsSchema.parse(data)

    await UserService.updateCurrencySettings(user.id, validated)

    revalidatePath('/settings/currency')
    return { success: true, message: 'Currency settings updated' }
  } catch (error: any) {
    console.error('Update currency settings error:', error)
    return { success: false, error: error.message || 'Failed to update currency settings' }
  }
}

export async function updateLanguageSettings(data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateLanguageSettingsSchema.parse(data)

    await UserService.updateLanguageSettings(user.id, validated)

    revalidatePath('/settings/language')
    return { success: true, message: 'Language settings updated' }
  } catch (error: any) {
    console.error('Update language settings error:', error)
    return { success: false, error: error.message || 'Failed to update language settings' }
  }
}
