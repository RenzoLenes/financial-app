"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCurrency } from "@/lib/utils/format"
import { cn } from "@/lib/utils"
import type { Card as CardType } from "@/lib/types"
import { useUserStore } from "@/lib/stores/use-user-store"
import { getCurrency } from "@/lib/constants/currencies"

interface CardCarouselProps {
  cards: CardType[]
  onAddCard?: () => void
}

export function CardCarousel({ cards, onAddCard }: CardCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const { user } = useUserStore()
  const userCurrency = user?.currency || 'USD'

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % (cards.length + 1))
  }

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + cards.length + 1) % (cards.length + 1))
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">My Cards</CardTitle>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent" onClick={prev}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8 bg-transparent" onClick={next}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden">
          <div
            className="flex gap-4 transition-transform duration-300"
            style={{ transform: `translateX(-${currentIndex * 100}%)` }}
          >
            {cards.map((card) => (
              <div key={card.id} className="min-w-full sm:min-w-[280px]">
                <div
                  className={cn(
                    "relative h-44 overflow-hidden rounded-xl bg-linear-to-br p-5 text-white",
                    card.gradient,
                  )}
                >
                  {/* Chip */}
                  <div className="mb-4 h-8 w-10 rounded bg-yellow-400/80" />

                  {/* Card Number */}
                  <div className="mb-4 font-mono text-lg tracking-wider">•••• •••• •••• {card.last4}</div>

                  {/* Card Details */}
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-white/70">Card Holder</p>
                      <p className="font-medium">{card.holder}</p>
                    </div>
                    <div>
                      <p className="text-xs text-white/70">Expires</p>
                      <p className="font-medium">{card.expiry}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-white/70">Balance</p>
                      <p className="font-bold">{formatCurrency(card.balance || 0, card.currency || 'USD')}</p>
                      {card.currency && card.currency !== userCurrency && (
                        <p className="text-xs text-white/50 mt-0.5">
                          {getCurrency(card.currency)?.flag} {card.currency}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Brand Logo */}
                  <div className="absolute right-5 top-5 font-bold uppercase tracking-wider">{card.brand}</div>
                </div>
              </div>
            ))}

            {/* Add New Card */}
            <div className="min-w-full sm:min-w-[280px]">
              <div className="flex h-44 items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/30 bg-muted/30">
                <Button variant="ghost" className="flex flex-col gap-2 h-auto py-4" onClick={onAddCard}>
                  <Plus className="h-8 w-8" />
                  <span>Add New Card</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Dots Indicator */}
        <div className="mt-4 flex justify-center gap-2">
          {[...Array(cards.length + 1)].map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={cn(
                "h-2 w-2 rounded-full transition-colors",
                currentIndex === idx ? "bg-primary" : "bg-muted-foreground/30",
              )}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
