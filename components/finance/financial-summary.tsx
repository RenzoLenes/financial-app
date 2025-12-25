"use client"
import { ArrowDownRight, ArrowUpRight, Wallet, TrendingUp, TrendingDown, PiggyBank, Info } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils/format"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { useUserStore } from "@/lib/stores/use-user-store"
import { getCurrency } from "@/lib/constants/currencies"
import { useTranslations } from "next-intl"

interface SummaryData {
  balance: number
  balanceChange: number
  income: number
  incomeChange: number
  expenses: number
  expensesChange: number
  savings: number
  savingsChange: number
}

interface FinancialSummaryProps {
  data: SummaryData | null
}

export function FinancialSummary({ data }: FinancialSummaryProps) {
  const t = useTranslations()
  const { user } = useUserStore()
  const baseCurrency = getCurrency(user?.currency || 'USD')

  if (!data) {
    return null
  }

  const summaryData = [
    {
      title: t('dashboard.totalBalance'),
      amount: data.balance,
      change: data.balanceChange,
      isPositive: data.balanceChange >= 0,
      icon: Wallet,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: t('dashboard.totalIncome'),
      amount: data.income,
      change: data.incomeChange,
      isPositive: data.incomeChange >= 0,
      icon: TrendingUp,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      title: t('dashboard.totalExpenses'),
      amount: data.expenses,
      change: data.expensesChange,
      isPositive: data.expensesChange < 0,
      icon: TrendingDown,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      title: t('dashboard.totalSavings'),
      amount: data.savings,
      change: data.savingsChange,
      isPositive: data.savingsChange >= 0,
      icon: PiggyBank,
      color: "text-chart-5",
      bgColor: "bg-chart-5/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {summaryData.map((item) => (
        <Card key={item.title}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">{item.title}</p>
                  {item.title === t('dashboard.totalBalance') && baseCurrency && (
                    <HoverCard>
                      <HoverCardTrigger>
                        <Info className="h-3 w-3 text-muted-foreground cursor-help" />
                      </HoverCardTrigger>
                      <HoverCardContent className="w-64">
                        <p className="text-xs text-muted-foreground">
                          {t('dashboard.balanceTooltip', { currency: baseCurrency.name, code: baseCurrency.code })}
                        </p>
                      </HoverCardContent>
                    </HoverCard>
                  )}
                </div>
                <p className="mt-1 text-2xl font-bold">{formatCurrency(item.amount, user?.currency)}</p>
                <div className="mt-2 flex items-center gap-1">
                  {item.isPositive ? (
                    <ArrowUpRight className="h-4 w-4 text-success" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-destructive" />
                  )}
                  <span className={`text-sm font-medium ${item.isPositive ? "text-success" : "text-destructive"}`}>
                    {Math.abs(item.change).toFixed(1)}%
                  </span>
                  <span className="text-sm text-muted-foreground">{t('dashboard.vsLastMonth')}</span>
                </div>
              </div>
              <div className={`rounded-lg p-2.5 ${item.bgColor}`}>
                <item.icon className={`h-5 w-5 ${item.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
