import { prisma } from '@/lib/prisma'
import type { CategoryDTO, CreateCategoryDTO, UpdateCategoryDTO, CategoryWithCount } from '@/lib/interfaces/category.interface'
import type { TransactionType } from '@prisma/client'

export class CategoryService {
  /**
   * Obtener todas las categorías de un usuario
   * Opcionalmente filtradas por tipo de transacción
   */
  static async getCategories(
    userId: string,
    type?: 'income' | 'expense'
  ): Promise<CategoryDTO[]> {
    const categories = await prisma.category.findMany({
      where: {
        user_id: userId,
        ...(type && { transaction_type: type }),
      },
      orderBy: [
        { is_default: 'desc' }, // Categorías por defecto primero
        { name: 'asc' }, // Luego alfabéticamente
      ],
    })

    return categories.map(this.toCategoryDTO)
  }

  /**
   * Obtener categorías con conteo de transacciones asociadas
   */
  static async getCategoriesWithCount(
    userId: string,
    type?: 'income' | 'expense'
  ): Promise<CategoryWithCount[]> {
    const categories = await prisma.category.findMany({
      where: {
        user_id: userId,
        ...(type && { transaction_type: type }),
      },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
      orderBy: [
        { is_default: 'desc' },
        { name: 'asc' },
      ],
    })

    return categories.map((cat) => ({
      ...this.toCategoryDTO(cat),
      transactionCount: cat._count.transactions,
    }))
  }

  /**
   * Obtener una categoría específica por ID
   */
  static async getCategoryById(
    id: string,
    userId: string
  ): Promise<CategoryDTO | null> {
    const category = await prisma.category.findFirst({
      where: {
        id,
        user_id: userId,
      },
    })

    return category ? this.toCategoryDTO(category) : null
  }

  /**
   * Crear una nueva categoría
   */
  static async createCategory(
    data: CreateCategoryDTO,
    userId: string
  ): Promise<CategoryDTO> {
    // Verificar que no exista una categoría con el mismo nombre y tipo
    const existing = await prisma.category.findFirst({
      where: {
        user_id: userId,
        name: data.name,
        transaction_type: data.transactionType,
      },
    })

    if (existing) {
      throw new Error(
        `A ${data.transactionType} category with the name "${data.name}" already exists`
      )
    }

    const category = await prisma.category.create({
      data: {
        user_id: userId,
        name: data.name,
        icon: data.icon,
        color: data.color,
        transaction_type: data.transactionType,
        is_default: false,
      },
    })

    return this.toCategoryDTO(category)
  }

  /**
   * Actualizar una categoría existente
   */
  static async updateCategory(
    id: string,
    data: UpdateCategoryDTO,
    userId: string
  ): Promise<CategoryDTO> {
    // Verificar que la categoría existe y pertenece al usuario
    const category = await prisma.category.findFirst({
      where: {
        id,
        user_id: userId,
      },
    })

    if (!category) {
      throw new Error('Category not found')
    }

    // Si se está actualizando el nombre, verificar que no exista otra con ese nombre
    if (data.name && data.name !== category.name) {
      const existing = await prisma.category.findFirst({
        where: {
          user_id: userId,
          name: data.name,
          transaction_type: category.transaction_type,
          id: { not: id },
        },
      })

      if (existing) {
        throw new Error(
          `A ${category.transaction_type} category with the name "${data.name}" already exists`
        )
      }
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.icon && { icon: data.icon }),
        ...(data.color && { color: data.color }),
      },
    })

    return this.toCategoryDTO(updated)
  }

  /**
   * Eliminar una categoría
   * Solo permite eliminar si no tiene transacciones asociadas
   */
  static async deleteCategory(id: string, userId: string): Promise<void> {
    // Verificar que la categoría existe y pertenece al usuario
    const category = await prisma.category.findFirst({
      where: {
        id,
        user_id: userId,
      },
      include: {
        _count: {
          select: { transactions: true },
        },
      },
    })

    if (!category) {
      throw new Error('Category not found')
    }

    // No permitir eliminar categorías por defecto
    if (category.is_default) {
      throw new Error('Cannot delete default categories')
    }

    // No permitir eliminar si tiene transacciones asociadas
    if (category._count.transactions > 0) {
      throw new Error(
        `Cannot delete category "${category.name}" because it has ${category._count.transactions} associated transaction(s). Please reassign or delete those transactions first.`
      )
    }

    await prisma.category.delete({
      where: { id },
    })
  }

  /**
   * Obtener categorías por defecto del sistema
   */
  static getDefaultCategories(): Array<Omit<CreateCategoryDTO, 'transactionType'> & { transactionType: TransactionType }> {
    return [
      // Expense categories
      { name: 'Food & Dining', icon: 'Utensils', color: '#FF6B6B', transactionType: 'expense' as TransactionType },
      { name: 'Transportation', icon: 'Car', color: '#4ECDC4', transactionType: 'expense' as TransactionType },
      { name: 'Shopping', icon: 'ShoppingCart', color: '#95E1D3', transactionType: 'expense' as TransactionType },
      { name: 'Entertainment', icon: 'Tv', color: '#F38181', transactionType: 'expense' as TransactionType },
      { name: 'Health', icon: 'Heart', color: '#AA96DA', transactionType: 'expense' as TransactionType },
      { name: 'Utilities', icon: 'Home', color: '#FCBAD3', transactionType: 'expense' as TransactionType },
      { name: 'Travel', icon: 'Plane', color: '#A8D8EA', transactionType: 'expense' as TransactionType },
      { name: 'Education', icon: 'BookOpen', color: '#FDCB6E', transactionType: 'expense' as TransactionType },

      // Income categories
      { name: 'Salary', icon: 'Briefcase', color: '#00B894', transactionType: 'income' as TransactionType },
      { name: 'Freelance', icon: 'Code', color: '#6C5CE7', transactionType: 'income' as TransactionType },
      { name: 'Investment', icon: 'TrendingUp', color: '#FDCB6E', transactionType: 'income' as TransactionType },
      { name: 'Gift', icon: 'Gift', color: '#FD79A8', transactionType: 'income' as TransactionType },
      { name: 'Other Income', icon: 'Plus', color: '#74B9FF', transactionType: 'income' as TransactionType },
    ]
  }

  /**
   * Crear categorías por defecto para un nuevo usuario
   */
  static async createDefaultCategories(userId: string): Promise<void> {
    const defaultCategories = this.getDefaultCategories()

    await prisma.category.createMany({
      data: defaultCategories.map((cat) => ({
        user_id: userId,
        name: cat.name,
        icon: cat.icon,
        color: cat.color,
        transaction_type: cat.transactionType,
        is_default: true,
      })),
      skipDuplicates: true,
    })
  }

  /**
   * Convertir modelo de Prisma a DTO
   */
  private static toCategoryDTO(category: any): CategoryDTO {
    return {
      id: category.id,
      userId: category.user_id,
      name: category.name,
      icon: category.icon,
      color: category.color,
      isDefault: category.is_default,
      transactionType: category.transaction_type,
      createdAt: category.created_at,
      updatedAt: category.updated_at,
    }
  }
}
