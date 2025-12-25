"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { SUPPORTED_CURRENCIES, getCurrencySymbol } from "@/lib/constants/currencies"
import type { Card } from "@/lib/types"

interface EditCardModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  card: Card | null
  onSuccess?: () => void
}

const gradientOptions = [
  { value: 'from-blue-600 to-blue-400', label: 'Blue' },
  { value: 'from-purple-600 to-purple-400', label: 'Purple' },
  { value: 'from-pink-600 to-pink-400', label: 'Pink' },
  { value: 'from-green-600 to-green-400', label: 'Green' },
  { value: 'from-gray-800 to-gray-600', label: 'Gray' },
  { value: 'from-red-600 to-red-400', label: 'Red' },
  { value: 'from-yellow-600 to-yellow-400', label: 'Yellow' },
  { value: 'from-indigo-600 to-indigo-400', label: 'Indigo' },
]

export function EditCardModal({ open, onOpenChange, card, onSuccess }: EditCardModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    last4: '',
    holder: '',
    expiry: '',
    credit_limit: '',
    brand: 'visa' as 'visa' | 'mastercard' | 'amex',
    card_type: 'credit' as 'credit' | 'debit',
    gradient: 'from-blue-600 to-blue-400',
    currency: 'USD',
  })

  // Load card data when modal opens or card changes
  useEffect(() => {
    if (open && card) {
      setFormData({
        name: card.name || '',
        last4: card.last4 || '',
        holder: card.holder || '',
        expiry: card.expiry || '',
        credit_limit: card.credit_limit?.toString() || '',
        brand: card.brand as 'visa' | 'mastercard' | 'amex',
        card_type: (card.card_type as 'credit' | 'debit') || 'credit',
        gradient: card.gradient || 'from-blue-600 to-blue-400',
        currency: card.currency || 'USD',
      })
    }
  }, [open, card])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!card) return

    // Validation - check required fields based on card type
    const requiredFields = [formData.name, formData.last4, formData.holder, formData.expiry]
    if (formData.card_type === 'credit') {
      requiredFields.push(formData.credit_limit)
    }
    if (requiredFields.some(field => !field)) {
      toast.error('Please fill in all required fields')
      return
    }

    if (formData.last4.length !== 4 || !/^\d+$/.test(formData.last4)) {
      toast.error('Last 4 digits must be exactly 4 numeric digits')
      return
    }

    if (!/^\d{2}\/\d{2}$/.test(formData.expiry)) {
      toast.error('Expiry must be in MM/YY format')
      return
    }

    // Validate credit_limit only for credit cards
    let creditLimit = 0
    if (formData.card_type === 'credit') {
      creditLimit = parseFloat(formData.credit_limit)
      if (isNaN(creditLimit) || creditLimit <= 0) {
        toast.error('Credit limit must be a positive number')
        return
      }
    } else {
      creditLimit = 0 // Debit cards always have credit_limit = 0
    }

    setLoading(true)

    try {
      const response = await fetch(`/api/cards/${card.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          last4: formData.last4,
          holder: formData.holder,
          expiry: formData.expiry,
          credit_limit: creditLimit,
          brand: formData.brand,
          card_type: formData.card_type,
          gradient: formData.gradient,
          currency: formData.currency,
        }),
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message || 'Card updated successfully')
        onSuccess?.()
        onOpenChange(false)
      } else {
        toast.error(result.error || 'Failed to update card')
      }
    } catch (error) {
      console.error('Error updating card:', error)
      toast.error('Failed to update card')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  if (!card) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Card</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Card Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Personal Visa"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              maxLength={50}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="last4">Last 4 Digits *</Label>
              <Input
                id="last4"
                placeholder="1234"
                value={formData.last4}
                onChange={(e) => handleChange('last4', e.target.value.replace(/\D/g, ''))}
                maxLength={4}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expiry">Expiry (MM/YY) *</Label>
              <Input
                id="expiry"
                placeholder="12/25"
                value={formData.expiry}
                onChange={(e) => {
                  let value = e.target.value.replace(/\D/g, '')
                  if (value.length >= 2) {
                    value = value.slice(0, 2) + '/' + value.slice(2, 4)
                  }
                  handleChange('expiry', value)
                }}
                maxLength={5}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="holder">Card Holder Name *</Label>
            <Input
              id="holder"
              placeholder="John Doe"
              value={formData.holder}
              onChange={(e) => handleChange('holder', e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency *</Label>
              <Select
                value={formData.currency}
                onValueChange={(value) => handleChange('currency', value)}
              >
                <SelectTrigger id="currency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SUPPORTED_CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      <div className="flex items-center gap-2">
                        <span>{currency.flag}</span>
                        <span>{currency.code}</span>
                        <span className="text-muted-foreground">- {currency.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Only show credit limit for credit cards */}
            {formData.card_type === 'credit' && (
              <div className="space-y-2">
                <Label htmlFor="credit_limit">Credit Limit ({getCurrencySymbol(formData.currency)}) *</Label>
                <Input
                  id="credit_limit"
                  type="number"
                  placeholder="10000"
                  value={formData.credit_limit}
                  onChange={(e) => handleChange('credit_limit', e.target.value)}
                  min="1"
                  step="1"
                  required
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Card Brand *</Label>
              <Select
                value={formData.brand}
                onValueChange={(value) => handleChange('brand', value)}
              >
                <SelectTrigger id="brand">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="visa">Visa</SelectItem>
                  <SelectItem value="mastercard">Mastercard</SelectItem>
                  <SelectItem value="amex">American Express</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="card_type">Card Type *</Label>
              <Select
                value={formData.card_type}
                onValueChange={(value) => handleChange('card_type', value)}
              >
                <SelectTrigger id="card_type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credit">Credit Card</SelectItem>
                  <SelectItem value="debit">Debit Card</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gradient">Card Color</Label>
            <Select
              value={formData.gradient}
              onValueChange={(value) => handleChange('gradient', value)}
            >
              <SelectTrigger id="gradient">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {gradientOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      <div className={`h-4 w-8 rounded bg-gradient-to-r ${option.value}`} />
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Updating...' : 'Update Card'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
