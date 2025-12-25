import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { DashboardService } from '@/lib/services'

export async function GET() {
  try {
    const user = await requireUser()

    const summary = await DashboardService.getDashboardSummary(user.id)

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Dashboard summary error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch dashboard summary' },
      { status: 500 }
    )
  }
}
