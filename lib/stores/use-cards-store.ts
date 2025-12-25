import { create } from 'zustand'
import type { Card } from '@/lib/types'

interface CardsState {
  cards: Card[]
  selectedCard: Card | null
  setCards: (cards: Card[]) => void
  setSelectedCard: (card: Card | null) => void
  addCard: (card: Card) => void
  updateCard: (id: string, updates: Partial<Card>) => void
  removeCard: (id: string) => void
  clearCards: () => void
}

export const useCardsStore = create<CardsState>((set) => ({
  cards: [],
  selectedCard: null,
  setCards: (cards) => set({ cards, selectedCard: cards[0] || null }),
  setSelectedCard: (selectedCard) => set({ selectedCard }),
  addCard: (card) =>
    set((state) => ({
      cards: [...state.cards, card],
      selectedCard: state.selectedCard || card,
    })),
  updateCard: (id, updates) =>
    set((state) => ({
      cards: state.cards.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      selectedCard:
        state.selectedCard?.id === id
          ? { ...state.selectedCard, ...updates }
          : state.selectedCard,
    })),
  removeCard: (id) =>
    set((state) => {
      const newCards = state.cards.filter((c) => c.id !== id)
      return {
        cards: newCards,
        selectedCard:
          state.selectedCard?.id === id ? newCards[0] || null : state.selectedCard,
      }
    }),
  clearCards: () => set({ cards: [], selectedCard: null }),
}))
