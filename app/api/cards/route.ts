import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { CardService } from '@/lib/services'

export async function GET() {
  try {
    const user = await requireUser()

    const cards = await CardService.getUserCardsWithMetrics(user.id)

    return NextResponse.json({ data: cards })
  } catch (error) {
    console.error('Cards API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch cards' },
      { status: 500 }
    )
  }
}
