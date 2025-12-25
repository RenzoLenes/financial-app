'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { setExchangeRateSchema, deleteExchangeRateSchema } from '@/lib/validations/exchange-rate'
import { UserExchangeRateService } from '@/lib/services'

/**
 * Obtener tasas de cambio requeridas para el usuario
 */
export async function getRequiredExchangeRates() {
  try {
    const user = await requireUser()
    const data = await UserExchangeRateService.getRequiredRates(user.id)

    return { success: true, data }
  } catch (error: any) {
    console.error('Get required exchange rates error:', error)
    return { success: false, error: error.message || 'Failed to get exchange rates' }
  }
}

/**
 * Establecer/actualizar una tasa de cambio
 */
export async function setExchangeRate(input: unknown) {
  try {
    const user = await requireUser()
    const validated = setExchangeRateSchema.parse(input)

    await UserExchangeRateService.setRate(
      user.id,
      validated.from_currency,
      validated.to_currency,
      validated.rate
    )

    revalidatePath('/settings/exchange-rates')
    return { success: true, message: 'Exchange rate updated successfully' }
  } catch (error: any) {
    console.error('Set exchange rate error:', error)
    return { success: false, error: error.message || 'Failed to set exchange rate' }
  }
}

/**
 * Eliminar una tasa de cambio
 */
export async function deleteExchangeRate(input: unknown) {
  try {
    const user = await requireUser()
    const validated = deleteExchangeRateSchema.parse(input)

    await UserExchangeRateService.deleteRate(
      user.id,
      validated.from_currency,
      validated.to_currency
    )

    revalidatePath('/settings/exchange-rates')
    return { success: true, message: 'Exchange rate deleted successfully' }
  } catch (error: any) {
    console.error('Delete exchange rate error:', error)
    return { success: false, error: error.message || 'Failed to delete exchange rate' }
  }
}

/**
 * Obtener todas las tasas de cambio del usuario
 */
export async function getAllExchangeRates() {
  try {
    const user = await requireUser()
    const rates = await UserExchangeRateService.getAllRates(user.id)

    return { success: true, data: rates }
  } catch (error: any) {
    console.error('Get all exchange rates error:', error)
    return { success: false, error: error.message || 'Failed to get exchange rates' }
  }
}
