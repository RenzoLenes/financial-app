"use client"

import { useState } from "react"
import { CardCarousel } from "@/components/finance/card-carousel"
import { AddCardModal } from "@/components/finance/add-card-modal"
import type { Card } from "@/lib/types"

interface DashboardCardsSectionProps {
  cards: Card[]
}

export function DashboardCardsSection({ cards }: DashboardCardsSectionProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  return (
    <>
      <CardCarousel
        cards={cards}
        onAddCard={() => setIsAddModalOpen(true)}
      />
      <AddCardModal
        open={isAddModalOpen}
        onOpenChange={setIsAddModalOpen}
      />
    </>
  )
}
