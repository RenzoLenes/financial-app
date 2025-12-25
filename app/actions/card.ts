'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { createCardSchema, updateCardSchema, updateCardStatusSchema } from '@/lib/validations/card'
import { CardService } from '@/lib/services'

export async function createCard(data: unknown) {
  try {
    const user = await requireUser()
    const validated = createCardSchema.parse(data)

    const card = await CardService.createCard(user.id, validated)

    revalidatePath('/cards')
    revalidatePath('/dashboard')

    return { success: true, data: card, message: 'Card created successfully' }
  } catch (error) {
    console.error('Create card error:', error)
    return { success: false, error: 'Failed to create card' }
  }
}

export async function updateCard(id: string, data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateCardSchema.parse(data)

    await CardService.updateCard(id, user.id, validated)

    revalidatePath('/cards')
    revalidatePath('/dashboard')
    return { success: true, message: 'Card updated successfully' }
  } catch (error) {
    console.error('Update card error:', error)
    return { success: false, error: 'Failed to update card' }
  }
}

export async function updateCardStatus(id: string, data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateCardStatusSchema.parse(data)

    await CardService.updateCardStatus(id, user.id, validated.status)

    revalidatePath('/cards')
    revalidatePath('/dashboard')

    const statusMessage =
      validated.status === 'frozen'
        ? 'Card frozen successfully'
        : validated.status === 'blocked'
          ? 'Card blocked successfully'
          : 'Card activated successfully'

    return { success: true, message: statusMessage }
  } catch (error) {
    console.error('Update card status error:', error)
    return { success: false, error: 'Failed to update card status' }
  }
}

export async function deleteCard(id: string) {
  try {
    const user = await requireUser()

    await CardService.deleteCard(id, user.id)

    revalidatePath('/cards')
    revalidatePath('/dashboard')
    return { success: true, message: 'Card deleted successfully' }
  } catch (error: any) {
    console.error('Delete card error:', error)
    return {
      success: false,
      error: error.message || 'Failed to delete card'
    }
  }
}
