import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { TransactionService } from '@/lib/services'

export async function GET(request: Request) {
  try {
    const user = await requireUser()

    // Parse query parameters for filtering
    const { searchParams } = new URL(request.url)
    const filters = {
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      cardId: searchParams.get('cardId') || undefined,
    }

    const transactions = await TransactionService.getTransactionsForExport(user.id, filters)

    // Generate CSV content
    const headers = [
      'Date',
      'Description',
      'Category',
      'Type',
      'Amount',
      'Status',
      'Card',
      'Notes',
    ].join(',')

    const rows = transactions.map((transaction) => {
      const date = new Date(transaction.date).toLocaleDateString()
      const description = `"${transaction.description.replace(/"/g, '""')}"`
      const category = transaction.category
      const type = transaction.type
      const amount = transaction.amount / 100 // Convert cents to dollars if needed
      const status = transaction.status
      const card = transaction.card
        ? `"${transaction.card.name} ****${transaction.card.last4}"`
        : 'N/A'
      const notes = transaction.notes
        ? `"${transaction.notes.replace(/"/g, '""')}"`
        : ''

      return [date, description, category, type, amount, status, card, notes].join(',')
    })

    const csv = [headers, ...rows].join('\n')

    // Return CSV file
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="transactions-${new Date().toISOString().split('T')[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error('CSV export error:', error)
    return NextResponse.json(
      { error: 'Failed to export transactions' },
      { status: 500 }
    )
  }
}
