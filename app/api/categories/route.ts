import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CategoryService } from '@/lib/services/category.service'
import { createCategorySchema } from '@/lib/validations/category'
import { z } from 'zod'

/**
 * GET /api/categories
 * Obtener categorías del usuario
 * Query params: type=income|expense (opcional)
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Obtener parámetro de tipo (opcional)
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type') as 'income' | 'expense' | null

    // Validar tipo si se proporciona
    if (type && !['income', 'expense'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid type parameter. Must be "income" or "expense"' },
        { status: 400 }
      )
    }

    const categories = await CategoryService.getCategoriesWithCount(
      user.id,
      type || undefined
    )

    return NextResponse.json(categories)
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/categories
 * Crear una nueva categoría
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Validar datos con Zod
    const validationResult = createCategorySchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.errors,
        },
        { status: 400 }
      )
    }

    const category = await CategoryService.createCategory(
      validationResult.data,
      user.id
    )

    return NextResponse.json(category, { status: 201 })
  } catch (error) {
    console.error('Error creating category:', error)

    if (error instanceof Error) {
      // Errores de validación de negocio (ej: categoría duplicada)
      if (error.message.includes('already exists')) {
        return NextResponse.json({ error: error.message }, { status: 409 })
      }
    }

    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    )
  }
}
