"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Wallet, ArrowUp, ArrowDown, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts"
import { formatCurrency } from "@/lib/utils/format"
import { toast } from "sonner"
import { useUserStore } from "@/lib/stores/use-user-store"
import { getCurrencySymbol } from "@/lib/constants/currencies"
import { useTranslations } from "next-intl"

const monthsOptions = [3, 6, 12]
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

export default function ReportsPage() {
  const t = useTranslations('reports')
  const tCommon = useTranslations('common')
  const [loading, setLoading] = useState(true)
  const [months, setMonths] = useState(6)
  const [chartType, setChartType] = useState<"line" | "bar">("line")
  const [reportData, setReportData] = useState<any>(null)

  // Fetch reports data
  useEffect(() => {
    async function fetchReports() {
      setLoading(true)
      try {
        const response = await fetch(`/api/reports?months=${months}`)
        const data = await response.json()
        setReportData(data)
      } catch (error) {
        console.error('Error fetching reports:', error)
        toast.error(t('failedToLoadReports'))
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [months])

  const { user } = useUserStore()
  const currencySymbol = getCurrencySymbol(user?.currency || 'USD')

  const formatYAxis = (value: number) => {
    if (value >= 1000000) {
      return `${currencySymbol}${(value / 1000000).toFixed(1)}M`
    }
    if (value >= 1000) {
      return `${currencySymbol}${(value / 1000).toFixed(0)}K`
    }
    return `${currencySymbol}${value}`
  }

  if (loading || !reportData) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-muted-foreground">{t('loadingReports')}</div>
      </div>
    )
  }

  const { monthlyTrends, categoryBreakdown, topCategories, summary } = reportData

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">{t('title')}</h1>
        <p className="text-muted-foreground">{t('analyzeFinancialData')}</p>
      </div>

      {/* Time-Based Analysis */}
      <Card>
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-lg">{t('spendingTrends')}</CardTitle>
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1">
              {monthsOptions.map((m) => (
                <Button
                  key={m}
                  variant={months === m ? "default" : "outline"}
                  size="sm"
                  onClick={() => setMonths(m)}
                >
                  {m} {t('months')}
                </Button>
              ))}
            </div>
            <div className="flex gap-1">
              <Button
                variant={chartType === "line" ? "default" : "outline"}
                size="sm"
                onClick={() => setChartType("line")}
              >
                {t('line')}
              </Button>
              <Button
                variant={chartType === "bar" ? "default" : "outline"}
                size="sm"
                onClick={() => setChartType("bar")}
              >
                {t('bar')}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === "line" ? (
                <LineChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={formatYAxis} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatCurrency(value, user?.currency)]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="income"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                    name="Income"
                  />
                  <Line
                    type="monotone"
                    dataKey="expenses"
                    stroke="#ef4444"
                    strokeWidth={2}
                    dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                    name="Expenses"
                  />
                </LineChart>
              ) : (
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={formatYAxis} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatCurrency(value, user?.currency)]}
                  />
                  <Legend />
                  <Bar dataKey="income" fill="#10b981" name="Income" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" fill="#ef4444" name="Expenses" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Metrics */}
          <div className="mt-6 grid gap-4 sm:grid-cols-4">
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
              <div className="rounded-lg bg-primary/10 p-2">
                <Wallet className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('avgIncome')}</p>
                <p className="text-lg font-bold">{formatCurrency(summary.averageIncome, user?.currency)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
              <div className="rounded-lg bg-destructive/10 p-2">
                <ArrowUp className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('avgExpenses')}</p>
                <p className="text-lg font-bold">{formatCurrency(summary.averageExpenses, user?.currency)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
              <div className="rounded-lg bg-success/10 p-2">
                <ArrowDown className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('totalIncome')}</p>
                <p className="text-lg font-bold text-success">{formatCurrency(summary.totalIncome, user?.currency)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-4">
              <div className="rounded-lg bg-chart-5/10 p-2">
                <Calendar className="h-5 w-5 text-chart-5" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('netSavings')}</p>
                <p className={`text-lg font-bold ${summary.netSavings >= 0 ? 'text-success' : 'text-destructive'}`}>
                  {formatCurrency(summary.netSavings, user?.currency)}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('expensesByCategory')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="percentage"
                    nameKey="category"
                  >
                    {categoryBreakdown.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">{t('totalExpenses')}</p>
              <p className="text-2xl font-bold">{formatCurrency(summary.totalExpenses, user?.currency)}</p>
            </div>
          </CardContent>
        </Card>

        {/* Monthly Overview Bar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('monthlyOverview')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrends.slice(-4)}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} tickFormatter={formatYAxis} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "white",
                      border: "1px solid #e5e7eb",
                      borderRadius: "8px",
                    }}
                    formatter={(value: number) => [formatCurrency(value, user?.currency)]}
                  />
                  <Bar dataKey="income" fill="#10b981" name="Income" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" fill="#ef4444" name="Expenses" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Expense Categories */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">{t('topExpenseCategories')}</CardTitle>
          <Button variant="link" className="text-primary">
            {t('viewAll')}
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {topCategories.map((cat: any, index: number) => (
            <div key={cat.category} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  <span className="font-medium">{cat.category}</span>
                </div>
                <div className="text-right">
                  <span className="font-semibold">{formatCurrency(cat.amount, user?.currency)}</span>
                  <span className="ml-2 text-sm text-muted-foreground">{cat.percentage.toFixed(1)}%</span>
                </div>
              </div>
              <Progress
                value={cat.percentage}
                className="h-2"
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
