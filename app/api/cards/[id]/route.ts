import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { CardService } from '@/lib/services/card.service'
import { prisma } from '@/lib/prisma'

// GET - Get single card
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const card = await CardService.getCardById(params.id, user.id)

    if (!card) {
      return NextResponse.json({ error: 'Card not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: card,
    })
  } catch (error) {
    console.error('Error fetching card:', error)
    return NextResponse.json(
      { error: 'Failed to fetch card' },
      { status: 500 }
    )
  }
}

// PUT - Update card
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Validate required fields
    if (!body.name || !body.last4 || !body.holder || !body.expiry || !body.credit_limit || !body.brand) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify card exists and belongs to user
    const existingCard = await CardService.getCardById(params.id, user.id)
    if (!existingCard) {
      return NextResponse.json(
        { error: 'Card not found' },
        { status: 404 }
      )
    }

    // Prepare update data
    const updateData: any = {
      name: body.name,
      last4: body.last4,
      holder: body.holder,
      expiry: body.expiry,
      credit_limit: Number(body.credit_limit),
      brand: body.brand,
    }

    // Handle optional fields
    if (body.gradient !== undefined) {
      updateData.gradient = body.gradient
    }

    if (body.currency !== undefined) {
      updateData.currency = body.currency
    }

    // Update card using service
    await CardService.updateCard(
      params.id,
      user.id,
      updateData
    )

    // Fetch updated card
    const updatedCard = await CardService.getCardById(params.id, user.id)

    return NextResponse.json({
      success: true,
      message: 'Card updated successfully',
      data: updatedCard,
    })
  } catch (error: any) {
    console.error('Error updating card:', error)

    return NextResponse.json(
      { error: 'Failed to update card' },
      { status: 500 }
    )
  }
}

// DELETE - Delete card
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify card exists and belongs to user
    const existingCard = await CardService.getCardById(params.id, user.id)
    if (!existingCard) {
      return NextResponse.json(
        { error: 'Card not found' },
        { status: 404 }
      )
    }

    // Check if card has transactions
    const transactionCount = await prisma.transaction.count({
      where: { card_id: params.id },
    })

    if (transactionCount > 0) {
      return NextResponse.json(
        {
          error: 'Cannot delete card with existing transactions',
          message: `This card has ${transactionCount} transaction(s). Please delete or reassign the transactions first.`
        },
        { status: 400 }
      )
    }

    // Delete card using service
    await CardService.deleteCard(params.id, user.id)

    return NextResponse.json({
      success: true,
      message: 'Card deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting card:', error)

    if (error.message?.includes('Cannot delete card with existing transactions')) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete card' },
      { status: 500 }
    )
  }
}
