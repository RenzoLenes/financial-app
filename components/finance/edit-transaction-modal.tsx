"use client"

import { useState, useEffect } from "react"
import { CalendarIcon, Pencil } from "lucide-react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { useCardsStore } from "@/lib/stores/use-cards-store"
import { toast } from "sonner"
import { getCurrencySymbol } from "@/lib/constants/currencies"
import * as LucideIcons from "lucide-react"
import type { Transaction } from "@/lib/types"
import type { CategoryDTO } from "@/lib/interfaces/category.interface"

interface EditTransactionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: Transaction | null
  onSuccess?: () => void
}

export function EditTransactionModal({ open, onOpenChange, transaction, onSuccess }: EditTransactionModalProps) {
  const { cards, setCards } = useCardsStore()

  const [type, setType] = useState<"income" | "expense">("expense")
  const [amount, setAmount] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [categories, setCategories] = useState<CategoryDTO[]>([])
  const [date, setDate] = useState<Date>(new Date())
  const [cardId, setCardId] = useState("")
  const [notes, setNotes] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCardCurrency, setSelectedCardCurrency] = useState<string>('USD')

  // Load transaction data when modal opens or transaction changes
  useEffect(() => {
    if (open && transaction) {
      setType(transaction.type as "income" | "expense")
      setAmount(transaction.amount.toString())
      setDescription(transaction.description)
      setCategoryId(transaction.category_id || "")
      setDate(new Date(transaction.date))
      setCardId(transaction.card_id || "")
      setNotes(transaction.notes || "")

      // Set currency from transaction's card
      if (transaction.card?.currency) {
        setSelectedCardCurrency(transaction.card.currency)
      }
    }
  }, [open, transaction])

  // Fetch cards on mount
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
    if (open && cards.length === 0) {
      fetchCards()
    }
  }, [open, cards.length, setCards])

  // Fetch categories when modal opens or type changes
  useEffect(() => {
    async function fetchCategories() {
      try {
        const response = await fetch(`/api/categories?type=${type}`)
        if (response.ok) {
          const data = await response.json()
          setCategories(data)
        }
      } catch (error) {
        console.error('Error fetching categories:', error)
      }
    }
    if (open) {
      fetchCategories()
    }
  }, [open, type])

  const handleSubmit = async () => {
    if (!transaction) return

    if (!description || !amount || !categoryId) {
      toast.error('Please fill in all required fields')
      return
    }

    setIsSubmitting(true)

    try {
      // Find selected category for name and icon
      const selectedCategory = categories.find(c => c.id === categoryId)

      const formData = {
        card_id: cardId || undefined,
        category_id: categoryId,
        description,
        category: selectedCategory?.name || "",
        amount: Number(amount),
        type,
        date,
        icon: selectedCategory?.icon || 'banknote',
        notes: notes || undefined,
      }

      const response = await fetch(`/api/transactions/${transaction.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message || 'Transaction updated successfully')
        onSuccess?.()
        onOpenChange(false)
      } else {
        toast.error(result.error || 'Failed to update transaction')
      }
    } catch (error) {
      console.error('Error updating transaction:', error)
      toast.error('Failed to update transaction')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!transaction) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Transaction Type Toggle */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={type === "income" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setType("income")}
            >
              Income
            </Button>
            <Button
              type="button"
              variant={type === "expense" ? "default" : "outline"}
              className="flex-1"
              onClick={() => setType("expense")}
            >
              Expense
            </Button>
          </div>

          {/* Amount */}
          <div className="text-center">
            <div className="text-4xl font-bold text-foreground">
              <span className="text-muted-foreground text-2xl">{getCurrencySymbol(selectedCardCurrency)}{' '}</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9]/g, ""))}
                placeholder="0"
                className="w-40 bg-transparent text-center outline-none border-b-2 border-primary"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <div className="relative">
              <Pencil className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Grocery run"
                className="pl-9"
              />
            </div>
          </div>

          {/* Category and Date */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {categories.length === 0 ? (
                    <div className="px-2 py-6 text-center text-sm text-muted-foreground">
                      No categories found
                    </div>
                  ) : (
                    categories.map((cat) => {
                      const IconComponent = (LucideIcons as any)[cat.icon] || LucideIcons.Tag
                      return (
                        <SelectItem key={cat.id} value={cat.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="flex h-5 w-5 items-center justify-center rounded"
                              style={{ backgroundColor: cat.color }}
                            >
                              <IconComponent className="h-3 w-3 text-white" />
                            </div>
                            <span>{cat.name}</span>
                          </div>
                        </SelectItem>
                      )
                    })
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "MM/dd/yyyy") : "Pick a date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Card Selection */}
          <div className="space-y-2">
            <Label>Card / Account</Label>
            <Select
              value={cardId}
              onValueChange={(value) => {
                setCardId(value)
                // Find the selected card and update currency
                const card = cards.find(c => c.id === value)
                setSelectedCardCurrency(card?.currency || 'USD')
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select card (optional)" />
              </SelectTrigger>
              <SelectContent>
                {cards.map((card) => (
                  <SelectItem key={card.id} value={card.id}>
                    <div className="flex items-center gap-2">
                      <span className="capitalize">{card.brand}</span> •••• {card.last4}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">
              Notes <span className="text-muted-foreground">(Optional)</span>
            </Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any additional details..."
              rows={3}
            />
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="flex-1" disabled={isSubmitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} className="flex-1" disabled={isSubmitting}>
            {isSubmitting ? 'Updating...' : 'Update Transaction'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
