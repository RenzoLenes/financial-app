import type React from "react"
import Link from "next/link"
import { Tv, Banknote, Coffee, ShoppingBag, Dumbbell, Plane, Zap, Utensils, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency, formatTime } from "@/lib/utils/format"
import type { Transaction } from "@/lib/types"
import { useTranslations } from "next-intl"

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  tv: Tv,
  banknote: Banknote,
  coffee: Coffee,
  "shopping-bag": ShoppingBag,
  dumbbell: Dumbbell,
  plane: Plane,
  zap: Zap,
  utensils: Utensils,
  "trending-up": TrendingUp,
}

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export function RecentTransactions({ transactions }: RecentTransactionsProps) {
  const t = useTranslations()
  const recentTransactions = transactions.slice(0, 5)

  return (
    <Card className="h-fit">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">{t('dashboard.recentTransactions')}</CardTitle>
        <Link href="/transactions" className="text-sm text-primary hover:underline">
          {t('common.viewAll')}
        </Link>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentTransactions.map((tx) => {
          const Icon = iconMap[tx.icon] || Banknote
          return (
            <div key={tx.id} className="flex items-center gap-3">
              <div className={`rounded-lg p-2.5 ${tx.type === "income" ? "bg-success/10" : "bg-muted"}`}>
                <Icon className={`h-4 w-4 ${tx.type === "income" ? "text-success" : "text-muted-foreground"}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{tx.description}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.category} • {formatTime(tx.date)}
                </p>
              </div>
              <p
                className={`font-semibold whitespace-nowrap ${
                  tx.type === "income" ? "text-success" : "text-destructive"
                }`}
              >
                {tx.type === "income" ? "+" : "-"}
                {formatCurrency(tx.amount, tx.card?.currency || 'USD')}
              </p>
            </div>
          )
        })}
      </CardContent>
    </Card>
  )
}
