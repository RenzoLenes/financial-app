import { create } from 'zustand'

interface DeleteTarget {
  type: 'card' | 'transaction'
  id: string
}

interface ModalState {
  isAddTransactionOpen: boolean
  isAddCardOpen: boolean
  isEditTransactionOpen: boolean
  isEditCardOpen: boolean
  isDeleteDialogOpen: boolean
  deleteTarget: DeleteTarget | null
  editingId: string | null
  openAddTransaction: () => void
  closeAddTransaction: () => void
  openAddCard: () => void
  closeAddCard: () => void
  openEditTransaction: (id: string) => void
  closeEditTransaction: () => void
  openEditCard: (id: string) => void
  closeEditCard: () => void
  openDeleteDialog: (type: 'card' | 'transaction', id: string) => void
  closeDeleteDialog: () => void
  closeAll: () => void
}

export const useModalStore = create<ModalState>((set) => ({
  isAddTransactionOpen: false,
  isAddCardOpen: false,
  isEditTransactionOpen: false,
  isEditCardOpen: false,
  isDeleteDialogOpen: false,
  deleteTarget: null,
  editingId: null,
  openAddTransaction: () =>
    set({
      isAddTransactionOpen: true,
      isEditTransactionOpen: false,
      editingId: null,
    }),
  closeAddTransaction: () =>
    set({
      isAddTransactionOpen: false,
    }),
  openAddCard: () =>
    set({
      isAddCardOpen: true,
      isEditCardOpen: false,
      editingId: null,
    }),
  closeAddCard: () =>
    set({
      isAddCardOpen: false,
    }),
  openEditTransaction: (id) =>
    set({
      isEditTransactionOpen: true,
      isAddTransactionOpen: false,
      editingId: id,
    }),
  closeEditTransaction: () =>
    set({
      isEditTransactionOpen: false,
      editingId: null,
    }),
  openEditCard: (id) =>
    set({
      isEditCardOpen: true,
      isAddCardOpen: false,
      editingId: id,
    }),
  closeEditCard: () =>
    set({
      isEditCardOpen: false,
      editingId: null,
    }),
  openDeleteDialog: (type, id) =>
    set({
      isDeleteDialogOpen: true,
      deleteTarget: { type, id },
    }),
  closeDeleteDialog: () =>
    set({
      isDeleteDialogOpen: false,
      deleteTarget: null,
    }),
  closeAll: () =>
    set({
      isAddTransactionOpen: false,
      isAddCardOpen: false,
      isEditTransactionOpen: false,
      isEditCardOpen: false,
      isDeleteDialogOpen: false,
      deleteTarget: null,
      editingId: null,
    }),
}))
