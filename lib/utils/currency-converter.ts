import type { Card } from '@prisma/client'
import { UserExchangeRateService } from '@/lib/services'

/**
 * Convertir balance de una tarjeta a la moneda objetivo
 */
export async function convertCardBalance(
  userId: string,
  card: Card,
  targetCurrency: string
): Promise<number> {
  // Si la moneda es la misma, no hay conversión
  if (card.currency === targetCurrency) {
    return card.balance
  }

  // Obtener tasa de cambio
  const rate = await UserExchangeRateService.getRate(
    userId,
    card.currency,
    targetCurrency
  )

  if (!rate) {
    // No hay tasa configurada, devolver 0
    console.warn(`No exchange rate configured for ${card.currency} → ${targetCurrency}`)
    return 0
  }

  return card.balance * rate
}

/**
 * Obtener balance total de todas las tarjetas en la moneda objetivo
 */
export async function getTotalBalance(
  userId: string,
  cards: Card[],
  targetCurrency: string
): Promise<{
  total: number
  breakdown: Array<{
    cardId: string
    cardName: string
    original: number
    originalCurrency: string
    converted: number
    rate?: number
    hasRate: boolean
  }>
  cardsWithoutRate: number
}> {
  let total = 0
  const breakdown = []
  let cardsWithoutRate = 0

  for (const card of cards) {
    let converted = 0
    let rate: number | undefined = undefined
    let hasRate = true

    if (card.currency === targetCurrency) {
      converted = card.balance
      hasRate = true
    } else {
      const exchangeRate = await UserExchangeRateService.getRate(
        userId,
        card.currency,
        targetCurrency
      )

      if (exchangeRate) {
        converted = card.balance * exchangeRate
        rate = exchangeRate
        hasRate = true
      } else {
        converted = 0
        hasRate = false
        cardsWithoutRate++
      }
    }

    total += converted
    breakdown.push({
      cardId: card.id,
      cardName: card.name,
      original: card.balance,
      originalCurrency: card.currency,
      converted,
      rate,
      hasRate
    })
  }

  return { total, breakdown, cardsWithoutRate }
}

/**
 * Convertir un monto específico entre dos monedas
 */
export async function convertAmount(
  userId: string,
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number | null> {
  if (fromCurrency === toCurrency) {
    return amount
  }

  const rate = await UserExchangeRateService.getRate(
    userId,
    fromCurrency,
    toCurrency
  )

  if (!rate) {
    return null
  }

  return amount * rate
}

/**
 * Versión cliente (sin async) - requiere que las tasas ya estén cargadas
 */
export function convertAmountSync(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  rate: number | null
): number | null {
  if (fromCurrency === toCurrency) {
    return amount
  }

  if (!rate) {
    return null
  }

  return amount * rate
}

/**
 * Calculate total from transactions with currency conversion
 * Converts each transaction amount to the target currency before summing
 */
export async function getTotalFromTransactions(
  userId: string,
  transactions: Array<{
    amount: number
    card: { currency: string } | null
  }>,
  targetCurrency: string
): Promise<number> {
  let total = 0

  for (const transaction of transactions) {
    const cardCurrency = transaction.card?.currency

    // If no card, assume transaction is in target currency
    if (!cardCurrency || cardCurrency === targetCurrency) {
      total += transaction.amount
      continue
    }

    // Get exchange rate and convert
    const rate = await UserExchangeRateService.getRate(
      userId,
      cardCurrency,
      targetCurrency
    )

    if (rate) {
      total += transaction.amount * rate
    } else {
      // No rate configured, skip this transaction (count as 0)
      console.warn(
        `No exchange rate for ${cardCurrency} → ${targetCurrency}, skipping transaction amount ${transaction.amount}`
      )
    }
  }

  return total
}
