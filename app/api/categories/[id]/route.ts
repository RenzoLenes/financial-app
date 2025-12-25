import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CategoryService } from '@/lib/services/category.service'
import { updateCategorySchema } from '@/lib/validations/category'

/**
 * GET /api/categories/[id]
 * Obtener una categoría específica
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const category = await CategoryService.getCategoryById(id, user.id)

    if (!category) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error fetching category:', error)
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    )
  }
}

/**
 * PUT /api/categories/[id]
 * Actualizar una categoría
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const body = await request.json()

    // Validar datos con Zod
    const validationResult = updateCategorySchema.safeParse(body)
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validationResult.error.errors,
        },
        { status: 400 }
      )
    }

    const category = await CategoryService.updateCategory(
      id,
      validationResult.data,
      user.id
    )

    return NextResponse.json(category)
  } catch (error) {
    console.error('Error updating category:', error)

    if (error instanceof Error) {
      // Categoría no encontrada
      if (error.message === 'Category not found') {
        return NextResponse.json({ error: error.message }, { status: 404 })
      }

      // Categoría duplicada
      if (error.message.includes('already exists')) {
        return NextResponse.json({ error: error.message }, { status: 409 })
      }
    }

    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/categories/[id]
 * Eliminar una categoría
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    await CategoryService.deleteCategory(id, user.id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting category:', error)

    if (error instanceof Error) {
      // Categoría no encontrada
      if (error.message === 'Category not found') {
        return NextResponse.json({ error: error.message }, { status: 404 })
      }

      // No se puede eliminar (tiene transacciones o es por defecto)
      if (
        error.message.includes('Cannot delete') ||
        error.message.includes('associated transaction')
      ) {
        return NextResponse.json({ error: error.message }, { status: 400 })
      }
    }

    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    )
  }
}
