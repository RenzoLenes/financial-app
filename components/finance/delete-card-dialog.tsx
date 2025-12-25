"use client"

import { useState } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { toast } from "sonner"
import type { Card } from "@/lib/types"
import { formatCurrency } from "@/lib/utils/format"

interface DeleteCardDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  card: Card | null
  onSuccess?: () => void
}

export function DeleteCardDialog({
  open,
  onOpenChange,
  card,
  onSuccess,
}: DeleteCardDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!card) return

    setIsDeleting(true)

    try {
      const response = await fetch(`/api/cards/${card.id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message || 'Card deleted successfully')
        onSuccess?.()
        onOpenChange(false)
      } else {
        toast.error(result.error || 'Failed to delete card')
      }
    } catch (error) {
      console.error('Error deleting card:', error)
      toast.error('Failed to delete card')
    } finally {
      setIsDeleting(false)
    }
  }

  if (!card) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Card</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>Are you sure you want to delete this card?</p>
            <div className="bg-muted p-3 rounded-md space-y-1 text-foreground">
              <p className="font-medium capitalize">{card.brand} •••• {card.last4}</p>
              <p className="text-sm">{card.name}</p>
              <p className="text-sm text-muted-foreground">{card.holder}</p>
              <p className="text-sm">
                Balance: {formatCurrency(Math.abs(card.balance || 0), card.currency || 'USD')}
              </p>
              <p className="text-sm">
                Credit Limit: {formatCurrency(card.credit_limit || 0, card.currency || 'USD')}
              </p>
            </div>
            <p className="text-destructive font-medium">
              This action cannot be undone. The card will be permanently removed from your account.
            </p>
            <p className="text-sm text-muted-foreground">
              Note: All transactions associated with this card will remain in your transaction history but will no longer show the card details.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive hover:bg-destructive/90"
          >
            {isDeleting ? 'Deleting...' : 'Delete Card'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
