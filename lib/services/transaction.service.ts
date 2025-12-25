import { prisma } from '@/lib/prisma'
import type { CreateTransactionInput, UpdateTransactionInput } from '@/lib/validations/transaction'
import { EmailService } from './email.service'
import { NotificationSettingsService } from './notification-settings.service'
import { formatDate, formatTime } from '@/lib/utils/format'

export class TransactionService {
  /**
   * Get all transactions for a user with filters and pagination
   */
  static async getUserTransactions(
    userId: string,
    filters: {
      search?: string
      category?: string
      type?: string
      cardId?: string
      status?: string
      startDate?: string
      endDate?: string
      page?: number
      limit?: number
    }
  ) {
    const page = filters.page || 1
    const limit = Math.min(filters.limit || 10, 100)
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = { user_id: userId }

    if (filters.search) {
      where.description = {
        contains: filters.search,
        mode: 'insensitive',
      }
    }

    if (filters.category && filters.category !== 'all') {
      where.category = filters.category
    }

    if (filters.type && filters.type !== 'all') {
      where.type = filters.type
    }

    if (filters.cardId && filters.cardId !== 'all') {
      where.card_id = filters.cardId
    }

    if (filters.status && filters.status !== 'all') {
      where.status = filters.status
    }

    if (filters.startDate) {
      where.date = { ...where.date, gte: new Date(filters.startDate) }
    }

    if (filters.endDate) {
      where.date = { ...where.date, lte: new Date(filters.endDate) }
    }

    // Get transactions with count
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          card: {
            select: {
              id: true,
              name: true,
              last4: true,
              brand: true,
              currency: true,
            },
          },
        },
        orderBy: { date: 'desc' },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ])

    return {
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    }
  }

  /**
   * Get recent transactions (for dashboard)
   */
  static async getRecentTransactions(userId: string, limit: number = 10) {
    return await prisma.transaction.findMany({
      where: { user_id: userId },
      include: {
        card: {
          select: {
            id: true,
            name: true,
            last4: true,
            brand: true,
            currency: true
          },
        },
      },
      orderBy: { date: 'desc' },
      take: limit,
    })
  }

  /**
   * Get transaction by ID
   */
  static async getTransactionById(transactionId: string, userId: string) {
    return await prisma.transaction.findFirst({
      where: {
        id: transactionId,
        user_id: userId,
      },
      include: {
        card: true,
      },
    })
  }

  /**
   * Create a new transaction
   */
  static async createTransaction(userId: string, data: CreateTransactionInput) {
    // Create transaction in a transaction block to ensure card balance is updated atomically
    let updatedBalance: number | null = null

    const transaction = await prisma.$transaction(async (tx) => {
      // Create the transaction
      const newTransaction = await tx.transaction.create({
        data: {
          ...data,
          user_id: userId,
          status: 'completed',
        },
        include: {
          card: {
            select: {
              id: true,
              name: true,
              last4: true,
              brand: true,
              currency: true,
              balance: true,
            },
          },
          user: {
            select: {
              email: true,
              name: true,
            },
          },
        },
      })

      // Update card balance if card is associated
      if (data.card_id) {
        const card = await tx.card.findUnique({
          where: { id: data.card_id },
          select: { balance: true },
        })

        if (card) {
          const newBalance = data.type === 'expense'
            ? card.balance - data.amount
            : card.balance + data.amount

          await tx.card.update({
            where: { id: data.card_id },
            data: { balance: newBalance },
          })

          // Store the updated balance to pass to notifications
          updatedBalance = newBalance
        }
      }

      return newTransaction
    })

    // Send notifications asynchronously (don't block transaction creation)
    this.sendTransactionNotifications(transaction, userId, updatedBalance).catch((error) => {
      console.error('Error sending transaction notifications:', error)
    })

    return transaction
  }

  /**
   * Send transaction notifications
   */
  private static async sendTransactionNotifications(
    transaction: any,
    userId: string,
    updatedBalance: number | null
  ) {
    try {
      const userEmail = transaction.user.email
      const userName = transaction.user.name || 'User'
      const cardInfo = transaction.card
        ? `${transaction.card.brand} ****${transaction.card.last4}`
        : 'No card'
      const currency = transaction.card?.currency || 'USD'
      // Use the updated balance passed from the transaction, fallback to 0
      const currentBalance = updatedBalance !== null ? updatedBalance : 0
      const dateTime = `${formatDate(transaction.date)} • ${formatTime(transaction.date)}`

      if (transaction.type === 'income') {
        // Check if should notify income
        const shouldNotify = await NotificationSettingsService.shouldNotifyIncome(
          userId,
          transaction.amount
        )

        if (shouldNotify) {
          await EmailService.sendNewIncomeEmail(
            userEmail,
            userName,
            transaction.amount,
            currency,
            transaction.category,
            cardInfo,
            dateTime,
            currentBalance
          )
        }
      } else if (transaction.type === 'expense') {
        // Check if should notify expense
        const shouldNotify = await NotificationSettingsService.shouldNotifyExpense(
          userId,
          transaction.amount,
          transaction.category
        )

        if (shouldNotify) {
          await EmailService.sendNewExpenseEmail(
            userEmail,
            userName,
            transaction.amount,
            currency,
            transaction.category,
            transaction.description,
            cardInfo,
            dateTime,
            currentBalance
          )
        }

        // Check if it's a large expense (security alert - always sent if enabled)
        const shouldNotifyLarge = await NotificationSettingsService.shouldNotifyLargeExpense(
          userId,
          transaction.amount
        )

        if (shouldNotifyLarge) {
          const threshold = await NotificationSettingsService.getLargeExpenseThreshold(userId)
          await EmailService.sendLargeExpenseAlert(
            userEmail,
            userName,
            transaction.amount,
            currency,
            transaction.category,
            cardInfo,
            dateTime,
            threshold
          )
        }

        // Check if card balance is low
        if (transaction.card) {
          const shouldNotifyLowBalance = await NotificationSettingsService.shouldNotifyLowBalance(
            userId,
            transaction.card.id,
            currentBalance
          )

          if (shouldNotifyLowBalance) {
            const thresholds = await NotificationSettingsService.getLowBalanceThresholds(userId)
            const threshold = thresholds[transaction.card.id] || 0
            await EmailService.sendLowBalanceAlert(
              userEmail,
              userName,
              `****${transaction.card.last4}`,
              currentBalance,
              currency,
              threshold
            )
          }
        }
      }
    } catch (error) {
      // Log but don't throw - notifications are non-critical
      console.error('Failed to send transaction notification:', error)
    }
  }

  /**
   * Update a transaction
   */
  static async updateTransaction(transactionId: string, userId: string, data: UpdateTransactionInput) {
    return await prisma.$transaction(async (tx) => {
      // Get original transaction
      const original = await tx.transaction.findUnique({
        where: { id: transactionId },
      })

      if (!original || original.user_id !== userId) {
        throw new Error('Transaction not found')
      }

      // Update the transaction
      const updated = await tx.transaction.update({
        where: { id: transactionId },
        data,
      })

      // Handle balance updates if amount, type, or card changed
      const amountChanged = data.amount !== undefined && data.amount !== original.amount
      const typeChanged = data.type !== undefined && data.type !== original.type
      const cardChanged = data.card_id !== undefined && data.card_id !== original.card_id

      if ((amountChanged || typeChanged || cardChanged) && original.card_id) {
        // Reverse original transaction
        const originalCard = await tx.card.findUnique({
          where: { id: original.card_id },
          select: { balance: true },
        })

        if (originalCard) {
          const reversedBalance = original.type === 'expense'
            ? originalCard.balance + original.amount
            : originalCard.balance - original.amount

          await tx.card.update({
            where: { id: original.card_id },
            data: { balance: reversedBalance },
          })
        }

        // Apply new transaction if still has a card
        const newCardId = data.card_id !== undefined ? data.card_id : original.card_id
        if (newCardId) {
          const newCard = await tx.card.findUnique({
            where: { id: newCardId },
            select: { balance: true },
          })

          if (newCard) {
            const newType = data.type !== undefined ? data.type : original.type
            const newAmount = data.amount !== undefined ? data.amount : original.amount
            const newBalance = newType === 'expense'
              ? newCard.balance - newAmount
              : newCard.balance + newAmount

            await tx.card.update({
              where: { id: newCardId },
              data: { balance: newBalance },
            })
          }
        }
      }

      return updated
    })
  }

  /**
   * Delete a transaction
   */
  static async deleteTransaction(transactionId: string, userId: string) {
    return await prisma.$transaction(async (tx) => {
      // Get transaction to reverse balance
      const transaction = await tx.transaction.findUnique({
        where: { id: transactionId },
      })

      if (!transaction || transaction.user_id !== userId) {
        throw new Error('Transaction not found')
      }

      // Delete the transaction
      await tx.transaction.delete({
        where: { id: transactionId },
      })

      // Reverse card balance if card was associated
      if (transaction.card_id) {
        const card = await tx.card.findUnique({
          where: { id: transaction.card_id },
          select: { balance: true },
        })

        if (card) {
          const reversedBalance = transaction.type === 'expense'
            ? card.balance + transaction.amount
            : card.balance - transaction.amount

          await tx.card.update({
            where: { id: transaction.card_id },
            data: { balance: reversedBalance },
          })
        }
      }

      return transaction
    })
  }

  /**
   * Get transactions for export (CSV)
   */
  static async getTransactionsForExport(
    userId: string,
    filters: {
      startDate?: string
      endDate?: string
      cardId?: string
    }
  ) {
    const where: any = { user_id: userId }

    if (filters.startDate) {
      where.date = { ...where.date, gte: new Date(filters.startDate) }
    }

    if (filters.endDate) {
      where.date = { ...where.date, lte: new Date(filters.endDate) }
    }

    if (filters.cardId && filters.cardId !== 'all') {
      where.card_id = filters.cardId
    }

    return await prisma.transaction.findMany({
      where,
      include: {
        card: {
          select: {
            name: true,
            last4: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    })
  }

  /**
   * Get transactions by date range
   */
  static async getTransactionsByDateRange(
    userId: string,
    startDate: Date,
    endDate: Date,
    status?: string
  ) {
    const where: any = {
      user_id: userId,
      date: {
        gte: startDate,
        lte: endDate,
      },
    }

    if (status) {
      where.status = status
    }

    return await prisma.transaction.findMany({
      where,
      select: {
        amount: true,
        type: true,
        category: true,
        date: true,
      },
    })
  }
}
