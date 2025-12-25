import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { DashboardService } from '@/lib/services'

export async function GET(request: Request) {
  try {
    const user = await requireUser()

    // Parse query parameters
    const { searchParams } = new URL(request.url)
    const months = parseInt(searchParams.get('months') || '6')

    const reports = await DashboardService.getMonthlyTrends(user.id, months)

    return NextResponse.json(reports)
  } catch (error) {
    console.error('Reports API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    )
  }
}
