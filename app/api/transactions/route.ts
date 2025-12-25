import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { TransactionService } from '@/lib/services'

export async function GET(request: Request) {
  try {
    const user = await requireUser()

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const filters = {
      search: searchParams.get('search') || undefined,
      category: searchParams.get('category') || undefined,
      type: searchParams.get('type') || undefined,
      cardId: searchParams.get('cardId') || undefined,
      status: searchParams.get('status') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      page: parseInt(searchParams.get('page') || '1'),
      limit: Math.min(parseInt(searchParams.get('limit') || '10'), 100),
    }

    const result = await TransactionService.getUserTransactions(user.id, filters)

    return NextResponse.json(result)
  } catch (error) {
    console.error('Transactions API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch transactions' },
      { status: 500 }
    )
  }
}
