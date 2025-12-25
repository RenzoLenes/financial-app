"use client"

import { useState, useEffect } from "react"
import { Plus, Snowflake, Eye, ChevronRight, Pencil, Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatCurrency, formatDate, formatTime } from "@/lib/utils/format"
import { cn } from "@/lib/utils"
import { useCardsStore } from "@/lib/stores/use-cards-store"
import { updateCardStatus } from "@/app/actions/card"
import { AddCardModal } from "@/components/finance/add-card-modal"
import { EditCardModal } from "@/components/finance/edit-card-modal"
import { DeleteCardDialog } from "@/components/finance/delete-card-dialog"
import { toast } from "sonner"
import type { Card as PrismaCard } from "@/lib/types"
import { useTranslations } from "next-intl"

type CardWithMetrics = PrismaCard & {
  transaction_count: number
  total_spent: number
  utilization: number
  available_credit: number
}

export default function CardsPage() {
  const t = useTranslations('cards')
  const tCommon = useTranslations('common')
  const tNav = useTranslations('navigation')
  const { cards: storeCards, setCards } = useCardsStore()
  const [cards, setLocalCards] = useState<CardWithMetrics[]>([])
  const [selectedCard, setSelectedCard] = useState<CardWithMetrics | null>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [cardTransactions, setCardTransactions] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [freezing, setFreezing] = useState(false)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [editingCard, setEditingCard] = useState<CardWithMetrics | null>(null)
  const [deletingCard, setDeletingCard] = useState<CardWithMetrics | null>(null)

  // Fetch cards with metrics
  useEffect(() => {
    async function fetchCards() {
      setLoading(true)
      try {
        const response = await fetch('/api/cards')
        const result = await response.json()
        if (result.data) {
          setCards(result.data)
          setLocalCards(result.data)
          if (result.data.length > 0) {
            setSelectedCard(result.data[0])
          }
        }
      } catch (error) {
        console.error('Error fetching cards:', error)
        toast.error(t('failedToLoadCards'))
      } finally {
        setLoading(false)
      }
    }
    fetchCards()
  }, [setCards])

  // Fetch transactions for selected card
  useEffect(() => {
    if (!selectedCard) return

    async function fetchCardTransactions() {
      try {
        const response = await fetch(`/api/transactions?cardId=${selectedCard?.id}&limit=10`)
        const result = await response.json()
        if (result.data) {
          setCardTransactions(result.data)
        }
      } catch (error) {
        console.error('Error fetching transactions:', error)
      }
    }
    fetchCardTransactions()
  }, [selectedCard])

  const filteredTransactions = cardTransactions.filter((tx) => {
    if (activeTab === "income") return tx.type === "income"
    if (activeTab === "outcome") return tx.type === "expense"
    return true
  })

  const handleFreezeCard = async () => {
    if (!selectedCard) return

    setFreezing(true)
    try {
      const newStatus = selectedCard.status === 'frozen' ? 'active' : 'frozen'
      const result = await updateCardStatus(selectedCard.id, newStatus)

      if (result.success) {
        toast.success(result.message)
        // Update local state
        setLocalCards(cards.map(c =>
          c.id === selectedCard.id ? { ...c, status: newStatus } : c
        ))
        setSelectedCard({ ...selectedCard, status: newStatus })
      } else {
        toast.error(result.error)
      }
    } catch (error) {
      toast.error('Failed to update card status')
    } finally {
      setFreezing(false)
    }
  }

  if (loading) {
    return <div className="flex justify-center items-center min-h-[400px]">{t('loadingCards')}</div>
  }

  if (cards.length === 0) {
    return (
      <>
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <p className="text-muted-foreground">{t('noCardsFound')}. {t('addFirstCard')}</p>
          <Button onClick={() => setIsAddModalOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            {t('addCard')}
          </Button>
        </div>
        <AddCardModal open={isAddModalOpen} onOpenChange={setIsAddModalOpen} />
      </>
    )
  }

  if (!selectedCard) return null

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
            <span>{tNav('dashboard')}</span>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{t('title')}</span>
          </div>
          <h1 className="text-2xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground">{t('description')}</p>
        </div>
        <Button className="gap-2" onClick={() => setIsAddModalOpen(true)}>
          <Plus className="h-4 w-4" />
          {t('addNewCard')}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Cards Display */}
        <div className="space-y-4">
          {cards.map((card) => (
            <button key={card.id} onClick={() => setSelectedCard(card)} className="w-full text-left">
              <div
                className={cn(
                  "relative h-44 overflow-hidden rounded-xl bg-linear-to-br p-5 text-white transition-all",
                  card.gradient,
                  selectedCard.id === card.id ? "ring-2 ring-primary ring-offset-2" : "opacity-80 hover:opacity-100",
                )}
              >
                <div className="mb-4 h-8 w-10 rounded bg-yellow-400/80" />
                <div className="mb-4 font-mono text-lg tracking-wider">•••• •••• •••• {card.last4}</div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-xs text-white/70">{t('cardHolder')}</p>
                    <p className="font-medium">{card.holder}</p>
                  </div>
                  <div>
                    <p className="text-xs text-white/70">{t('expires')}</p>
                    <p className="font-medium">{card.expiry}</p>
                  </div>
                </div>
                <div className="absolute right-5 top-5 font-bold uppercase tracking-wider">{card.brand}</div>
                {card.status === 'frozen' && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-sm">
                    <Badge variant="secondary" className="bg-white/90">{t('frozen')}</Badge>
                  </div>
                )}
              </div>
            </button>
          ))}

          {/* Add New Card */}
          <div className="flex h-44 items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/30">
            <Button variant="ghost" className="flex flex-col gap-2 h-auto py-4" onClick={() => setIsAddModalOpen(true)}>
              <Plus className="h-8 w-8" />
              <span>{t('addNewCard')}</span>
            </Button>
          </div>
        </div>

        {/* Card Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card Info */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="capitalize">
                  {selectedCard.brand} {t('endingIn')} {selectedCard.last4}
                </CardTitle>
                <p className="text-sm text-muted-foreground">{t('cardDetailsAndLimits')}</p>
              </div>
              <Badge variant={selectedCard.status === 'active' ? 'default' : selectedCard.status === 'frozen' ? 'secondary' : 'destructive'}>
                {selectedCard.status === 'active' ? t('active') : selectedCard.status === 'frozen' ? t('frozen') : t('inactive')}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className={`grid gap-4 ${selectedCard.card_type === 'credit' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                {selectedCard.card_type === 'credit' && (
                  <div className="rounded-lg bg-muted/50 p-4">
                    <p className="text-sm text-muted-foreground">{t('creditLimit')}</p>
                    <p className="text-xl font-bold">{formatCurrency(selectedCard.credit_limit, selectedCard.currency || 'USD')}</p>
                  </div>
                )}
                {selectedCard.card_type === 'credit' && (
                  <div className="rounded-lg bg-success/10 p-4">
                    <p className="text-sm text-muted-foreground">{t('availableCredit')}</p>
                    <p className="text-xl font-bold text-success">{formatCurrency(selectedCard.available_credit, selectedCard.currency || 'USD')}</p>
                  </div>
                )}
                <div className="rounded-lg bg-muted/50 p-4">
                  <p className="text-sm text-muted-foreground">{t('currentBalance')}</p>
                  <p className="text-xl font-bold">{formatCurrency(Math.abs(selectedCard.balance), selectedCard.currency || 'USD')}</p>
                </div>
                {selectedCard.card_type === 'debit' && (
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-900/20 p-4">
                    <p className="text-sm text-muted-foreground">{t('cardType')}</p>
                    <p className="text-xl font-bold capitalize">{selectedCard.card_type === 'credit' ? t('credit') : t('debit')}</p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <Button
                  variant="outline"
                  className="gap-2 bg-transparent"
                  onClick={handleFreezeCard}
                  disabled={freezing}
                >
                  <Snowflake className="h-4 w-4" />
                  {freezing ? t('updating') : selectedCard.status === 'frozen' ? t('unfreezeCard') : t('freezeCard')}
                </Button>
                <Button variant="outline" className="gap-2 bg-transparent">
                  <Eye className="h-4 w-4" />
                  {t('viewPin')}
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 bg-transparent"
                  onClick={() => setEditingCard(selectedCard)}
                >
                  <Pencil className="h-4 w-4" />
                  {t('editCard')}
                </Button>
                <Button
                  variant="outline"
                  className="gap-2 bg-transparent text-destructive hover:text-destructive"
                  onClick={() => setDeletingCard(selectedCard)}
                >
                  <Trash2 className="h-4 w-4" />
                  {t('deleteCard')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Spending Limit */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('creditUtilization')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span>{t('spent')}: {formatCurrency(selectedCard.total_spent, selectedCard.currency || 'USD')}</span>
                  <span>{t('limit')}: {formatCurrency(selectedCard.credit_limit, selectedCard.currency || 'USD')}</span>
                </div>
                <Progress value={selectedCard.utilization} className="h-3" />
                <p className="text-sm text-muted-foreground">
                  {t('creditLimitUsed', { percentage: selectedCard.utilization.toFixed(1) })}
                </p>
                <div className="pt-2 flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t('totalTransactions')}</span>
                  <span className="text-sm font-medium">{selectedCard.transaction_count}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card Transactions */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">{t('recentTransactions')}</CardTitle>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList>
                  <TabsTrigger value="all">{t('all')}</TabsTrigger>
                  <TabsTrigger value="income">{t('income')}</TabsTrigger>
                  <TabsTrigger value="outcome">{t('outcome')}</TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('transaction')}</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.slice(0, 5).map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{tx.description}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(tx.date)} • {formatTime(tx.date)}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tx.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={tx.status === "completed" ? "default" : "outline"}
                          className={tx.status === "completed" ? "bg-success text-success-foreground" : ""}
                        >
                          {tx.status}
                        </Badge>
                      </TableCell>
                      <TableCell
                        className={`text-right font-semibold ${
                          tx.type === "income" ? "text-success" : "text-destructive"
                        }`}
                      >
                        {tx.type === "income" ? "+" : "-"}
                        {formatCurrency(tx.amount, selectedCard.currency || 'USD')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <AddCardModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
      />

      <EditCardModal
        open={!!editingCard}
        onOpenChange={(open) => !open && setEditingCard(null)}
        card={editingCard}
        onSuccess={async () => {
          // Refetch cards after successful edit
          const response = await fetch('/api/cards')
          const result = await response.json()
          if (result.data) {
            setCards(result.data)
            setLocalCards(result.data)
            // Update selected card if it's the one being edited
            const updated = result.data.find((c: any) => c.id === editingCard?.id)
            if (updated) {
              setSelectedCard(updated)
            }
          }
        }}
      />

      <DeleteCardDialog
        open={!!deletingCard}
        onOpenChange={(open) => !open && setDeletingCard(null)}
        card={deletingCard}
        onSuccess={async () => {
          // Refetch cards after successful delete
          const response = await fetch('/api/cards')
          const result = await response.json()
          if (result.data) {
            setCards(result.data)
            setLocalCards(result.data)
            // Select the first card if the deleted one was selected
            if (result.data.length > 0) {
              setSelectedCard(result.data[0])
            } else {
              setSelectedCard(null)
            }
          }
        }}
      />
    </div>
  )
}
