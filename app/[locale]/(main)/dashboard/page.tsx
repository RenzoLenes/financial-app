import { FinancialSummary } from "@/components/finance/financial-summary"
import { DashboardCardsSection } from "@/components/finance/dashboard-cards-section"
import { ActivityChart } from "@/components/finance/activity-chart"
import { RecentTransactions } from "@/components/finance/recent-transactions"
import { requireUser } from "@/lib/auth"
import { CardService, DashboardService, TransactionService } from "@/lib/services"

async function getDashboardData() {
  const user = await requireUser()

  // Fetch dashboard summary directly from service
  const summary = await DashboardService.getDashboardSummary(user.id)

  // Fetch monthly trends directly from service
  const reportsData = await DashboardService.getMonthlyTrends(user.id, 6)

  // Fetch cards directly from service (server-side)
  const cards = await CardService.getUserCardsWithMetrics(user.id)

  // Fetch recent transactions directly from service (last 10)
  const transactions = await TransactionService.getRecentTransactions(user.id, 10)

  return {
    summary,
    cards,
    transactions,
    monthlyTrends: reportsData?.monthlyTrends || []
  }
}

export default async function DashboardPage() {
  const { summary, cards, transactions, monthlyTrends } = await getDashboardData()

  return (
    <div className="space-y-6">
      {/* Financial Summary Cards */}
      <FinancialSummary data={summary} />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column - Cards & Chart */}
        <div className="space-y-6 lg:col-span-2">
          <DashboardCardsSection cards={cards} />
          <ActivityChart data={monthlyTrends} />
        </div>

        {/* Right Column - Recent Transactions */}
        <div>
          <RecentTransactions transactions={transactions} />
        </div>
      </div>
    </div>
  )
}
