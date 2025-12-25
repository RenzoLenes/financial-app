import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { TransactionService } from '@/lib/services/transaction.service'

// GET - Get single transaction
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

    const transaction = await TransactionService.getTransactionById(params.id, user.id)

    if (!transaction) {
      return NextResponse.json({ error: 'Transaction not found' }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: transaction,
    })
  } catch (error) {
    console.error('Error fetching transaction:', error)
    return NextResponse.json(
      { error: 'Failed to fetch transaction' },
      { status: 500 }
    )
  }
}

// PUT - Update transaction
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
    if (!body.description || !body.amount || !body.category || !body.type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Prepare update data
    const updateData: any = {
      description: body.description,
      amount: Number(body.amount),
      category: body.category,
      type: body.type,
      date: body.date ? new Date(body.date) : undefined,
    }

    // Handle optional fields
    if (body.card_id !== undefined) {
      updateData.card_id = body.card_id || null
    }

    if (body.notes !== undefined) {
      updateData.notes = body.notes || null
    }

    if (body.status) {
      updateData.status = body.status
    }

    // Update transaction using service
    const transaction = await TransactionService.updateTransaction(
      params.id,
      user.id,
      updateData
    )

    return NextResponse.json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction,
    })
  } catch (error: any) {
    console.error('Error updating transaction:', error)

    if (error.message === 'Transaction not found') {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to update transaction' },
      { status: 500 }
    )
  }
}

// DELETE - Delete transaction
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

    // Delete transaction using service (will handle balance reversal)
    await TransactionService.deleteTransaction(params.id, user.id)

    return NextResponse.json({
      success: true,
      message: 'Transaction deleted successfully',
    })
  } catch (error: any) {
    console.error('Error deleting transaction:', error)

    if (error.message === 'Transaction not found') {
      return NextResponse.json(
        { error: 'Transaction not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to delete transaction' },
      { status: 500 }
    )
  }
}
