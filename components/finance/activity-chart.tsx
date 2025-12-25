"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts"
import { formatCurrency } from "@/lib/utils/format"
import { useUserStore } from "@/lib/stores/use-user-store"
import { useTranslations } from "next-intl"

interface MonthlyData {
  month: string
  income: number
  expenses: number
}

interface ActivityChartProps {
  data: MonthlyData[]
}

export function ActivityChart({ data }: ActivityChartProps) {
  const t = useTranslations()
  const { user } = useUserStore()
  const [view, setView] = useState<"both" | "income" | "expenses">("both")

  const formatYAxis = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(0)}M`
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(0)}K`
    }
    return value.toString()
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">{t('dashboard.activityOverview')}</CardTitle>
        <div className="flex gap-1">
          <Button variant={view === "both" ? "default" : "outline"} size="sm" onClick={() => setView("both")}>
            {t('cards.all')}
          </Button>
          <Button variant={view === "income" ? "default" : "outline"} size="sm" onClick={() => setView("income")}>
            {t('transactions.income')}
          </Button>
          <Button variant={view === "expenses" ? "default" : "outline"} size="sm" onClick={() => setView("expenses")}>
            {t('transactions.expense')}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expensesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} tickFormatter={formatYAxis} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "white",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
                formatter={(value: number) => [
                  formatCurrency(value, user?.currency || 'USD'),
                ]}
              />
              <Legend />
              {(view === "both" || view === "income") && (
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#incomeGradient)"
                  name={t('transactions.income')}
                />
              )}
              {(view === "both" || view === "expenses") && (
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fill="url(#expensesGradient)"
                  name={t('transactions.expense')}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
