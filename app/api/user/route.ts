import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { UserService } from '@/lib/services'
import { CategoryService } from '@/lib/services/category.service'

export async function GET() {
  try {
    const authUser = await requireUser()
    const user = await UserService.getUserById(authUser.id)

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Get user API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    )
  }
}


export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { id, email, name, avatar_url } = body

    if (!id || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Crear usuario en la DB
    const user = await UserService.createUser({
      id,
      email,
      name,
      avatar_url,
    })

    // Crear categorías por defecto para el nuevo usuario
    await CategoryService.createDefaultCategories(id)

    return NextResponse.json({ success: true, user })
  } catch (err: any) {
    console.error('Create user API error:', err)
    return NextResponse.json(
      { error: err.message || 'Failed to create user' },
      { status: 500 }
    )
  }
}
