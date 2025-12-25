import { CardStatus } from '@/generated/prisma/enums'
import { prisma } from '@/lib/prisma'
import type { CreateCardInput, UpdateCardInput } from '@/lib/validations/card'
import { EmailService } from './email.service'
import { NotificationSettingsService } from './notification-settings.service'
import { formatDate, formatTime } from '@/lib/utils/format'


export class CardService {
  /**
   * Get all cards for a user
   */
  static async getUserCards(userId: string) {
    return await prisma.card.findMany({
      where: { user_id: userId },
      orderBy: { created_at: 'desc' },
    })
  }

  /**
   * Get all cards with transaction counts and metrics
   */
  static async getUserCardsWithMetrics(userId: string) {
    const cards = await prisma.card.findMany({
      where: { user_id: userId },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: { created_at: 'desc' },
    })

    // Calculate metrics for each card
    const cardsWithMetrics = await Promise.all(
      cards.map(async (card) => {
        // Get total spent (expenses only)
        const expenses = await prisma.transaction.aggregate({
          where: {
            card_id: card.id,
            type: 'expense',
            status: 'completed',
          },
          _sum: {
            amount: true,
          },
        })

        const totalSpent = expenses._sum.amount || 0
        const utilization = card.credit_limit > 0 ? (Math.abs(card.balance) / card.credit_limit) * 100 : 0
        const availableCredit = card.credit_limit - Math.abs(card.balance)

        return {
          ...card,
          transaction_count: card._count.transactions,
          total_spent: totalSpent,
          utilization: Math.round(utilization * 10) / 10,
          available_credit: availableCredit,
        }
      })
    )

    return cardsWithMetrics
  }

  /**
   * Get single card by ID
   */
  static async getCardById(cardId: string, userId: string) {
    return await prisma.card.findFirst({
      where: {
        id: cardId,
        user_id: userId,
      },
    })
  }

  /**
   * Create a new card
   */
  static async createCard(userId: string, data: CreateCardInput) {
    const card = await prisma.card.create({
      data: {
        ...data,
        user_id: userId,
        balance: 0,
        status: 'active',
      },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    })

    // Send notification asynchronously
    this.sendCardAddedNotification(card, userId).catch((error) => {
      console.error('Error sending card added notification:', error)
    })

    return card
  }

  /**
   * Send card added notification
   */
  private static async sendCardAddedNotification(card: any, userId: string) {
    try {
      // Check if notification is enabled
      const shouldNotify = await NotificationSettingsService.isNotificationEnabled(
        userId,
        'notify_card_added'
      )

      if (!shouldNotify) return

      const userEmail = card.user.email
      const userName = card.user.name || 'User'
      const dateTime = `${formatDate(card.created_at)} • ${formatTime(card.created_at)}`

      await EmailService.sendNewCardAddedEmail(
        userEmail,
        userName,
        card.brand,
        card.last4,
        dateTime
      )
    } catch (error) {
      console.error('Failed to send card added notification:', error)
    }
  }

  /**
   * Update card details
   */
  static async updateCard(cardId: string, userId: string, data: UpdateCardInput) {
    return await prisma.card.updateMany({
      where: {
        id: cardId,
        user_id: userId,
      },
      data,
    })
  }

  /**
   * Update card status
   */
  static async updateCardStatus(cardId: string, userId: string, status: CardStatus) {
    return await prisma.card.updateMany({
      where: {
        id: cardId,
        user_id: userId,
      },
      data: { status },
    })
  }

  /**
   * Update card balance
   */
  static async updateCardBalance(cardId: string, newBalance: number) {
    return await prisma.card.update({
      where: { id: cardId },
      data: { balance: newBalance },
    })
  }

  /**
   * Delete card (only if no transactions)
   */
  static async deleteCard(cardId: string, userId: string) {
    // Check if card has transactions
    const transactionCount = await prisma.transaction.count({
      where: { card_id: cardId },
    })

    if (transactionCount > 0) {
      throw new Error('Cannot delete card with existing transactions')
    }

    // Get card info before deleting
    const card = await prisma.card.findFirst({
      where: {
        id: cardId,
        user_id: userId,
      },
      include: {
        user: {
          select: {
            email: true,
            name: true,
          },
        },
      },
    })

    if (!card) {
      throw new Error('Card not found')
    }

    // Delete the card
    const result = await prisma.card.deleteMany({
      where: {
        id: cardId,
        user_id: userId,
      },
    })

    // Send notification asynchronously
    this.sendCardRemovedNotification(card, userId).catch((error) => {
      console.error('Error sending card removed notification:', error)
    })

    return result
  }

  /**
   * Send card removed notification
   */
  private static async sendCardRemovedNotification(card: any, userId: string) {
    try {
      // Check if notification is enabled
      const shouldNotify = await NotificationSettingsService.isNotificationEnabled(
        userId,
        'notify_card_removed'
      )

      if (!shouldNotify) return

      const userEmail = card.user.email
      const userName = card.user.name || 'User'
      const dateTime = `${formatDate(new Date())} • ${formatTime(new Date())}`

      await EmailService.sendCardRemovedEmail(
        userEmail,
        userName,
        card.brand,
        card.last4,
        dateTime
      )
    } catch (error) {
      console.error('Failed to send card removed notification:', error)
    }
  }

  /**
   * Get card balance
   */
  static async getCardBalance(cardId: string) {
    const card = await prisma.card.findUnique({
      where: { id: cardId },
      select: { balance: true },
    })

    return card?.balance || 0
  }
}
