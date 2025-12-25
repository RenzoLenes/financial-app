import { prisma } from '@/lib/prisma'
import { getTotalBalance, getTotalFromTransactions } from '@/lib/utils/currency-converter'

export class DashboardService {
  /**
   * Get dashboard summary with financial metrics
   */
  static async getDashboardSummary(userId: string) {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
    const startOfPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endOfPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

    // Get user's base currency
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { currency: true },
    })

    const baseCurrency = user?.currency || 'USD'

    // Get all cards with balances and currency
    const cards = await prisma.card.findMany({
      where: { user_id: userId },
      select: {
        id: true,
        name: true,
        balance: true,
        credit_limit: true,
        currency: true,
      },
    })

    // Get current month transactions
    const currentMonthTransactions = await prisma.transaction.findMany({
      where: {
        user_id: userId,
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
        status: 'completed',
      },
      select: {
        amount: true,
        type: true,
        card: {
          select: {
            currency: true,
          },
        },
      },
    })

    // Get previous month transactions
    const prevMonthTransactions = await prisma.transaction.findMany({
      where: {
        user_id: userId,
        date: {
          gte: startOfPrevMonth,
          lte: endOfPrevMonth,
        },
        status: 'completed',
      },
      select: {
        amount: true,
        type: true,
        card: {
          select: {
            currency: true,
          },
        },
      },
    })

    // Calculate current month totals with currency conversion
    const currentIncome = await getTotalFromTransactions(
      userId,
      currentMonthTransactions.filter((t) => t.type === 'income'),
      baseCurrency
    )

    const currentExpenses = await getTotalFromTransactions(
      userId,
      currentMonthTransactions.filter((t) => t.type === 'expense'),
      baseCurrency
    )

    // Calculate previous month totals with currency conversion
    const prevIncome = await getTotalFromTransactions(
      userId,
      prevMonthTransactions.filter((t) => t.type === 'income'),
      baseCurrency
    )

    const prevExpenses = await getTotalFromTransactions(
      userId,
      prevMonthTransactions.filter((t) => t.type === 'expense'),
      baseCurrency
    )

    // Calculate card totals with currency conversion
    const { total: totalBalance, cardsWithoutRate } = await getTotalBalance(
      userId,
      cards,
      baseCurrency
    )

    const totalCreditLimit = cards.reduce((sum, card) => sum + (card.credit_limit || 0), 0)
    const availableCredit = totalCreditLimit - Math.abs(totalBalance)

    // Calculate savings
    const currentSavings = currentIncome - currentExpenses
    const prevSavings = prevIncome - prevExpenses

    // Calculate percentage changes
    const calculatePercentageChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0
      return ((current - previous) / previous) * 100
    }

    const balanceChange = 0 // Would need historical data
    const incomeChange = calculatePercentageChange(currentIncome, prevIncome)
    const expensesChange = calculatePercentageChange(currentExpenses, prevExpenses)
    const savingsChange = calculatePercentageChange(currentSavings, prevSavings)

    return {
      balance: totalBalance,
      balanceChange,
      income: currentIncome,
      incomeChange,
      expenses: currentExpenses,
      expensesChange,
      savings: currentSavings,
      savingsChange,
      availableCredit,
      totalCreditLimit,
    }
  }

  /**
   * Get monthly trends for reports
   */
  static async getMonthlyTrends(userId: string, months: number = 6) {
    const now = new Date()
    const startDate = new Date(now.getFullYear(), now.getMonth() - months + 1, 1)

    // Get all transactions in date range
    const transactions = await prisma.transaction.findMany({
      where: {
        user_id: userId,
        date: { gte: startDate },
        status: 'completed',
      },
      select: {
        amount: true,
        type: true,
        category: true,
        date: true,
        card: {
          select: {
            currency: true,
          },
        },
      },
      orderBy: { date: 'asc' },
    })

    // Get user's base currency
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { currency: true },
    })
    const baseCurrency = user?.currency || 'USD'

    // Group transactions by month first
    const monthlyTransactions: Record<string, typeof transactions> = {}
    const categoryTransactions: Record<string, typeof transactions> = {}

    transactions.forEach((transaction) => {
      const date = new Date(transaction.date)
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`

      // Group by month
      if (!monthlyTransactions[monthKey]) {
        monthlyTransactions[monthKey] = []
      }
      monthlyTransactions[monthKey].push(transaction)

      // Group expenses by category
      if (transaction.type === 'expense') {
        if (!categoryTransactions[transaction.category]) {
          categoryTransactions[transaction.category] = []
        }
        categoryTransactions[transaction.category].push(transaction)
      }
    })

    // Convert and sum for each month
    const monthlyData: Record<string, { income: number; expenses: number }> = {}

    for (const [monthKey, monthTransactions] of Object.entries(monthlyTransactions)) {
      const income = await getTotalFromTransactions(
        userId,
        monthTransactions.filter((t) => t.type === 'income'),
        baseCurrency
      )

      const expenses = await getTotalFromTransactions(
        userId,
        monthTransactions.filter((t) => t.type === 'expense'),
        baseCurrency
      )

      monthlyData[monthKey] = { income, expenses }
    }

    // Convert and sum for each category
    const categoryData: Record<string, number> = {}

    for (const [category, categoryTxns] of Object.entries(categoryTransactions)) {
      categoryData[category] = await getTotalFromTransactions(
        userId,
        categoryTxns,
        baseCurrency
      )
    }

    // Format monthly trends
    const monthlyTrends = Object.entries(monthlyData).map(([month, data]) => ({
      month,
      income: data.income,
      expenses: data.expenses,
      net: data.income - data.expenses,
    }))

    // Calculate total expenses for percentage
    const totalExpenses = Object.values(categoryData).reduce((sum, amount) => sum + amount, 0)

    // Format category breakdown
    const categoryBreakdown = Object.entries(categoryData)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)

    // Get top 5 categories
    const topCategories = categoryBreakdown.slice(0, 5)

    // Calculate summary statistics
    const totalIncome = monthlyTrends.reduce((sum, m) => sum + m.income, 0)
    const totalExpensesSum = monthlyTrends.reduce((sum, m) => sum + m.expenses, 0)
    const averageIncome = totalIncome / Math.max(monthlyTrends.length, 1)
    const averageExpenses = totalExpensesSum / Math.max(monthlyTrends.length, 1)

    return {
      monthlyTrends,
      categoryBreakdown,
      topCategories,
      summary: {
        totalIncome,
        totalExpenses: totalExpensesSum,
        averageIncome: Math.round(averageIncome),
        averageExpenses: Math.round(averageExpenses),
        netSavings: totalIncome - totalExpensesSum,
      },
    }
  }
}
