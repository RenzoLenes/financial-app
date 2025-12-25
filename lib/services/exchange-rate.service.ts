import { prisma } from '@/lib/prisma'

export class UserExchangeRateService {
  /**
   * Obtener tasa de cambio de un usuario
   */
  static async getRate(
    userId: string,
    fromCurrency: string,
    toCurrency: string
  ): Promise<number | null> {
    // Si es la misma moneda, la tasa es 1
    if (fromCurrency === toCurrency) return 1

    const rate = await prisma.userExchangeRate.findUnique({
      where: {
        user_id_from_currency_to_currency: {
          user_id: userId,
          from_currency: fromCurrency,
          to_currency: toCurrency,
        }
      }
    })

    return rate?.rate || null
  }

  /**
   * Establecer/actualizar tasa de cambio
   */
  static async setRate(
    userId: string,
    fromCurrency: string,
    toCurrency: string,
    rate: number
  ) {
    return await prisma.userExchangeRate.upsert({
      where: {
        user_id_from_currency_to_currency: {
          user_id: userId,
          from_currency: fromCurrency,
          to_currency: toCurrency,
        }
      },
      update: { rate },
      create: {
        user_id: userId,
        from_currency: fromCurrency,
        to_currency: toCurrency,
        rate,
      }
    })
  }

  /**
   * Obtener todas las monedas usadas en las tarjetas de un usuario
   */
  static async getUserCurrencies(userId: string): Promise<string[]> {
    const cards = await prisma.card.findMany({
      where: { user_id: userId },
      select: { currency: true },
      distinct: ['currency']
    })

    return cards.map(c => c.currency)
  }

  /**
   * Obtener tipos de cambio necesarios para un usuario
   * (solo monedas que usa en sus tarjetas → su moneda base)
   */
  static async getRequiredRates(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { currency: true }
    })

    if (!user) {
      throw new Error('User not found')
    }

    const cardCurrencies = await this.getUserCurrencies(userId)
    const baseCurrency = user.currency

    // Filtrar monedas diferentes a la base
    const foreignCurrencies = cardCurrencies.filter(c => c !== baseCurrency)

    // Obtener tasas existentes
    const rates = await prisma.userExchangeRate.findMany({
      where: {
        user_id: userId,
        from_currency: { in: foreignCurrencies },
        to_currency: baseCurrency
      }
    })

    return {
      baseCurrency,
      currencies: foreignCurrencies,
      rates: rates.map(r => ({
        from: r.from_currency,
        to: r.to_currency,
        rate: r.rate,
        updatedAt: r.updated_at
      })),
      missingRates: foreignCurrencies.filter(
        c => !rates.find(r => r.from_currency === c)
      )
    }
  }

  /**
   * Eliminar una tasa de cambio
   */
  static async deleteRate(
    userId: string,
    fromCurrency: string,
    toCurrency: string
  ) {
    return await prisma.userExchangeRate.delete({
      where: {
        user_id_from_currency_to_currency: {
          user_id: userId,
          from_currency: fromCurrency,
          to_currency: toCurrency,
        }
      }
    })
  }

  /**
   * Obtener todas las tasas de cambio de un usuario
   */
  static async getAllRates(userId: string) {
    return await prisma.userExchangeRate.findMany({
      where: { user_id: userId },
      orderBy: { from_currency: 'asc' }
    })
  }
}
