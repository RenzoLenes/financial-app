import { create } from 'zustand'
import type { Prisma } from '@/lib/types'

type TransactionWithCard = Prisma.TransactionGetPayload<{
  include: { card: { select: { id: true; name: true; last4: true; brand: true } } }
}>

interface TransactionFilters {
  search: string
  category: string
  type: 'all' | 'income' | 'expense'
  cardId: string
}

interface PaginationState {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface TransactionsState {
  transactions: TransactionWithCard[]
  filters: TransactionFilters
  pagination: PaginationState
  setTransactions: (transactions: TransactionWithCard[]) => void
  addTransaction: (transaction: TransactionWithCard) => void
  updateTransaction: (id: string, updates: Partial<TransactionWithCard>) => void
  removeTransaction: (id: string) => void
  setFilters: (filters: Partial<TransactionFilters>) => void
  setPagination: (pagination: Partial<PaginationState>) => void
  resetFilters: () => void
  clearTransactions: () => void
}

const defaultFilters: TransactionFilters = {
  search: '',
  category: 'all',
  type: 'all',
  cardId: 'all',
}

const defaultPagination: PaginationState = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
}

export const useTransactionsStore = create<TransactionsState>((set) => ({
  transactions: [],
  filters: defaultFilters,
  pagination: defaultPagination,
  setTransactions: (transactions) => set({ transactions }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [transaction, ...state.transactions],
    })),
  updateTransaction: (id, updates) =>
    set((state) => ({
      transactions: state.transactions.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    })),
  setFilters: (filters) =>
    set((state) => ({
      filters: { ...state.filters, ...filters },
      pagination: { ...state.pagination, page: 1 }, // Reset to first page when filtering
    })),
  setPagination: (pagination) =>
    set((state) => ({
      pagination: { ...state.pagination, ...pagination },
    })),
  resetFilters: () =>
    set({
      filters: defaultFilters,
      pagination: defaultPagination,
    }),
  clearTransactions: () =>
    set({
      transactions: [],
      filters: defaultFilters,
      pagination: defaultPagination,
    }),
}))
