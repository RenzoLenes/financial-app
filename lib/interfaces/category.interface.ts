export interface CategoryDTO {
  id: string
  userId: string
  name: string
  icon: string
  color: string
  isDefault: boolean
  transactionType: 'income' | 'expense'
  createdAt: Date
  updatedAt: Date
}

export interface CreateCategoryDTO {
  name: string
  icon: string
  color: string
  transactionType: 'income' | 'expense'
}

export interface UpdateCategoryDTO {
  name?: string
  icon?: string
  color?: string
}

export interface CategoryWithCount extends CategoryDTO {
  transactionCount: number
}
