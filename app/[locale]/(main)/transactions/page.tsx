"use client"

import { useEffect, useState } from "react"
import type React from "react"
import { Download, Plus, Search, Pencil, Trash2 } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tv, Banknote, Coffee, ShoppingBag, Dumbbell, Plane, Zap, Utensils, TrendingUp } from "lucide-react"
import { formatCurrency, formatDate } from "@/lib/utils/format"
import { AddTransactionModal } from "@/components/finance/add-transaction-modal"
import { EditTransactionModal } from "@/components/finance/edit-transaction-modal"
import { DeleteTransactionDialog } from "@/components/finance/delete-transaction-dialog"
import { useTransactionsStore } from "@/lib/stores/use-transactions-store"
import { useCardsStore } from "@/lib/stores/use-cards-store"
import { toast } from "sonner"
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

export default function TransactionsPage() {
  const t = useTranslations('transactions')
  const tCommon = useTranslations('common')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [deletingTransaction, setDeletingTransaction] = useState<Transaction | null>(null)

  const { transactions, filters, pagination, setTransactions, setFilters, setPagination } = useTransactionsStore()
  const { cards, setCards } = useCardsStore()

  // Fetch cards for filter dropdown
  useEffect(() => {
    async function fetchCards() {
      try {
        const response = await fetch('/api/cards')
        const result = await response.json()
        if (result.data) {
          setCards(result.data)
        }
      } catch (error) {
        console.error('Error fetching cards:', error)
      }
    }
    if (cards.length === 0) {
      fetchCards()
    }
  }, [cards.length, setCards])

  // Fetch transactions
  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true)
      try {
        const params = new URLSearchParams()
        if (filters.search) params.append('search', filters.search)
        if (filters.category !== 'all') params.append('category', filters.category)
        if (filters.type !== 'all') params.append('type', filters.type)
        if (filters.cardId !== 'all') params.append('cardId', filters.cardId)
        params.append('page', pagination.page.toString())
        params.append('limit', pagination.limit.toString())

        const response = await fetch(`/api/transactions?${params.toString()}`)
        const result = await response.json()

        if (response.ok) {
          setTransactions(result.data || [])
          setPagination({
            total: result.pagination.total,
            totalPages: result.pagination.totalPages,
          })
        }
      } catch (error) {
        console.error('Error fetching transactions:', error)
        toast.error(t('failedToLoad'))
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [filters, pagination.page, pagination.limit, setTransactions, setPagination])

  const handleExportCSV = async () => {
    try {
      const params = new URLSearchParams()
      if (filters.cardId !== 'all') params.append('cardId', filters.cardId)

      const response = await fetch(`/api/transactions/export?${params.toString()}`)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success(t('exportedSuccessfully'))
    } catch (error) {
      console.error('Export error:', error)
      toast.error(t('failedToExport'))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground">{t('viewManageTransactions')}</p>
        </div>
      </div>

      {/* Toolbar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t('searchTransactions')}
                  value={filters.search}
                  onChange={(e) => setFilters({ search: e.target.value })}
                  className="pl-9"
                />
              </div>

              <div className="flex gap-2">
                <Select
                  value={filters.type}
                  onValueChange={(value) => setFilters({ type: value as 'all' | 'income' | 'expense' })}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('allTypes')}</SelectItem>
                    <SelectItem value="income">{t('income')}</SelectItem>
                    <SelectItem value="expense">{t('expense')}</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.category}
                  onValueChange={(value) => setFilters({ category: value })}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('allCategories')}</SelectItem>
                    <SelectItem value="Entertainment">Entertainment</SelectItem>
                    <SelectItem value="Income">Income</SelectItem>
                    <SelectItem value="Food & Drink">Food & Drink</SelectItem>
                    <SelectItem value="Shopping">Shopping</SelectItem>
                    <SelectItem value="Health">Health</SelectItem>
                    <SelectItem value="Travel">Travel</SelectItem>
                    <SelectItem value="Utilities">Utilities</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.cardId}
                  onValueChange={(value) => setFilters({ cardId: value })}
                >
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder={t('allCards')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">{t('allCards')}</SelectItem>
                    {cards.map((card) => (
                      <SelectItem key={card.id} value={card.id}>
                        {card.brand} •••• {card.last4}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExportCSV}>
                <Download className="h-4 w-4" />
                {t('exportCSV')}
              </Button>
              <Button className="gap-2" onClick={() => setIsModalOpen(true)}>
                <Plus className="h-4 w-4" />
                {t('addTransaction')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">{tCommon('loading')}</div>
          ) : transactions.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">{t('noTransactionsFound')}</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('description')}</TableHead>
                  <TableHead>{t('category')}</TableHead>
                  <TableHead>{t('card')}</TableHead>
                  <TableHead>{t('date')}</TableHead>
                  <TableHead className="text-right">{t('amount')}</TableHead>
                  <TableHead className="text-right">{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => {
                  const Icon = iconMap[tx.icon] || Banknote

                  return (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className={`rounded-lg p-2 ${tx.type === "income" ? "bg-success/10" : "bg-muted"}`}>
                            <Icon
                              className={`h-4 w-4 ${tx.type === "income" ? "text-success" : "text-muted-foreground"}`}
                            />
                          </div>
                          <div>
                            <p className="font-medium">{tx.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {tx.status === "completed" ? t('completed') : t('pending')}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tx.category}</Badge>
                      </TableCell>
                      <TableCell>
                        {tx.card && (
                          <div className="flex items-center gap-2">
                            <div
                              className={`h-2 w-2 rounded-full ${
                                tx.card.brand === "visa"
                                  ? "bg-blue-500"
                                  : tx.card.brand === "mastercard"
                                    ? "bg-purple-500"
                                    : "bg-emerald-500"
                              }`}
                            />
                            <span className="text-sm">•••• {tx.card.last4}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{formatDate(tx.date)}</TableCell>
                      <TableCell
                        className={`text-right font-semibold ${
                          tx.type === "income" ? "text-success" : "text-destructive"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount, tx.card?.currency || 'USD')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setEditingTransaction(tx)}
                            className="h-8 w-8 p-0"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setDeletingTransaction(tx)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      {!loading && transactions.length > 0 && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {t('showingResults', {
              start: (pagination.page - 1) * pagination.limit + 1,
              end: Math.min(pagination.page * pagination.limit, pagination.total),
              total: pagination.total
            })}
          </p>
          <div className="flex gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === 1}
              onClick={() => setPagination({ page: pagination.page - 1 })}
            >
              {tCommon('previous')}
            </Button>
            {[...Array(Math.min(pagination.totalPages, 5))].map((_, i) => (
              <Button
                key={i + 1}
                variant={pagination.page === i + 1 ? "default" : "outline"}
                size="sm"
                onClick={() => setPagination({ page: i + 1 })}
              >
                {i + 1}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => setPagination({ page: pagination.page + 1 })}
            >
              {tCommon('next')}
            </Button>
          </div>
        </div>
      )}

      <AddTransactionModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSuccess={() => {
          // Refetch transactions after successful add
          setPagination({ page: 1 })
        }}
      />

      <EditTransactionModal
        open={!!editingTransaction}
        onOpenChange={(open) => !open && setEditingTransaction(null)}
        transaction={editingTransaction}
        onSuccess={() => {
          // Refetch transactions after successful edit
          setPagination({ page: pagination.page })
        }}
      />

      <DeleteTransactionDialog
        open={!!deletingTransaction}
        onOpenChange={(open) => !open && setDeletingTransaction(null)}
        transaction={deletingTransaction}
        onSuccess={() => {
          // Refetch transactions after successful delete
          setPagination({ page: pagination.page })
        }}
      />
    </div>
  )
}
