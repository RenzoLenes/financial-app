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
import type { Transaction } from "@/lib/types"
import { formatCurrency } from "@/lib/utils/format"

interface DeleteTransactionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  transaction: Transaction | null
  onSuccess?: () => void
}

export function DeleteTransactionDialog({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: DeleteTransactionDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async () => {
    if (!transaction) return

    setIsDeleting(true)

    try {
      const response = await fetch(`/api/transactions/${transaction.id}`, {
        method: 'DELETE',
      })

      const result = await response.json()

      if (result.success) {
        toast.success(result.message || 'Transaction deleted successfully')
        onSuccess?.()
        onOpenChange(false)
      } else {
        toast.error(result.error || 'Failed to delete transaction')
      }
    } catch (error) {
      console.error('Error deleting transaction:', error)
      toast.error('Failed to delete transaction')
    } finally {
      setIsDeleting(false)
    }
  }

  if (!transaction) return null

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>Are you sure you want to delete this transaction?</p>
            <div className="bg-muted p-3 rounded-md space-y-1 text-foreground">
              <p className="font-medium">{transaction.description}</p>
              <p className="text-sm">
                {transaction.type === 'income' ? '+' : '-'}
                {formatCurrency(transaction.amount, transaction.card?.currency || 'USD')}
              </p>
              <p className="text-sm text-muted-foreground">{transaction.category}</p>
              {transaction.card && (
                <p className="text-sm text-muted-foreground">
                  {transaction.card.brand} •••• {transaction.card.last4}
                </p>
              )}
            </div>
            <p className="text-destructive font-medium">
              This action cannot be undone. The transaction will be permanently removed and the card balance will be adjusted.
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
            {isDeleting ? 'Deleting...' : 'Delete Transaction'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
