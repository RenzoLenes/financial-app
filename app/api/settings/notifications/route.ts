import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { NotificationService } from '@/lib/services/notification.service'

export async function GET() {
  try {
    const user = await requireUser()
    const settings = await NotificationService.getSettings(user.id)
    return NextResponse.json(settings)
  } catch (error) {
    console.error('Fetch notification settings error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notification settings' },
      { status: 500 }
    )
  }
}
