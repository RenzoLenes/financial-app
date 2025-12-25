'use server'

import { requireUser } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { createTransactionSchema, updateTransactionSchema } from '@/lib/validations/transaction'
import { TransactionService } from '@/lib/services'

export async function createTransaction(data: unknown) {
  try {
    const user = await requireUser()
    const validated = createTransactionSchema.parse(data)

    const transaction = await TransactionService.createTransaction(user.id, validated)

    revalidatePath('/transactions')
    revalidatePath('/dashboard')
    revalidatePath('/cards')

    return { success: true, data: transaction, message: 'Transaction created successfully' }
  } catch (error) {
    console.error('Create transaction error:', error)
    return { success: false, error: 'Failed to create transaction' }
  }
}

export async function updateTransaction(id: string, data: unknown) {
  try {
    const user = await requireUser()
    const validated = updateTransactionSchema.parse(data)

    const transaction = await TransactionService.updateTransaction(id, user.id, validated)

    revalidatePath('/transactions')
    revalidatePath('/dashboard')
    revalidatePath('/cards')

    return { success: true, data: transaction, message: 'Transaction updated successfully' }
  } catch (error: any) {
    console.error('Update transaction error:', error)
    return { success: false, error: error.message || 'Failed to update transaction' }
  }
}

export async function deleteTransaction(id: string) {
  try {
    const user = await requireUser()

    await TransactionService.deleteTransaction(id, user.id)

    revalidatePath('/transactions')
    revalidatePath('/dashboard')
    revalidatePath('/cards')

    return { success: true, message: 'Transaction deleted successfully' }
  } catch (error: any) {
    console.error('Delete transaction error:', error)
    return { success: false, error: error.message || 'Failed to delete transaction' }
  }
}
