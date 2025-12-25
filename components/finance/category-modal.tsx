"use client"

import { useState, useEffect } from "react"
import { useTranslations } from 'next-intl'
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import * as LucideIcons from "lucide-react"
import { ChevronDown } from "lucide-react"
import { allowedIcons } from "@/lib/validations/category"
import type { CategoryDTO } from "@/lib/interfaces/category.interface"

interface CategoryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: { name: string; icon: string; color: string; transactionType: "income" | "expense" }) => Promise<void>
  category?: CategoryDTO | null
  defaultType?: "income" | "expense"
}

const colorPresets = [
  "#FF6B6B", "#4ECDC4", "#95E1D3", "#F38181", "#AA96DA",
  "#FCBAD3", "#A8D8EA", "#FDCB6E", "#00B894", "#6C5CE7",
  "#FD79A8", "#74B9FF", "#FF7675", "#55EFC4", "#81ECEC",
  "#A29BFE", "#FAB1A0", "#DFE6E9", "#636E72", "#B2BEC3"
]

export function CategoryModal({ open, onOpenChange, onSave, category, defaultType = "expense" }: CategoryModalProps) {
  const t = useTranslations('categories')
  const tCommon = useTranslations('common')
  const tTransactions = useTranslations('transactions')
  const [name, setName] = useState("")
  const [icon, setIcon] = useState("ShoppingCart")
  const [color, setColor] = useState("#FF6B6B")
  const [transactionType, setTransactionType] = useState<"income" | "expense">(defaultType)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [iconPopoverOpen, setIconPopoverOpen] = useState(false)

  useEffect(() => {
    if (category) {
      setName(category.name)
      setIcon(category.icon)
      setColor(category.color)
      setTransactionType(category.transactionType)
    } else {
      setName("")
      setIcon("ShoppingCart")
      setColor("#FF6B6B")
      setTransactionType(defaultType)
    }
  }, [category, defaultType])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSave({ name, icon, color, transactionType })
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving category:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const IconComponent = (LucideIcons as any)[icon] || LucideIcons.Tag

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {category ? t('editCategory') : t('addCategory')}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Category Name */}
            <div className="space-y-2">
              <Label htmlFor="name">{t('categoryName')}</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('enterCategoryName')}
                required
                maxLength={50}
              />
            </div>

            {/* Transaction Type (only for new categories) */}
            {!category && (
              <div className="space-y-2">
                <Label htmlFor="type">{tTransactions('transactionType')}</Label>
                <Select value={transactionType} onValueChange={(value: "income" | "expense") => setTransactionType(value)}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="expense">{tTransactions('expense')}</SelectItem>
                    <SelectItem value="income">{tTransactions('income')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Icon Selector */}
            <div className="space-y-2">
              <Label htmlFor="icon">{t('icon')}</Label>
              <Popover open={iconPopoverOpen} onOpenChange={setIconPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="icon"
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={iconPopoverOpen}
                    className="w-full justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <IconComponent className="h-4 w-4" />
                      <span>{icon}</span>
                    </div>
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[400px] p-0" align="start">
                  <div className="max-h-[300px] overflow-y-auto">
                    <div className="grid grid-cols-4 gap-2 p-2">
                      {allowedIcons.map((iconName) => {
                        const Icon = (LucideIcons as any)[iconName]
                        if (!Icon) return null

                        return (
                          <button
                            key={iconName}
                            type="button"
                            onClick={() => {
                              setIcon(iconName)
                              setIconPopoverOpen(false)
                            }}
                            className={`flex flex-col items-center gap-1 rounded-lg p-2 hover:bg-accent transition-colors ${
                              icon === iconName ? "bg-accent" : ""
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                            <span className="text-xs truncate max-w-full">{iconName}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>

            {/* Color Picker */}
            <div className="space-y-2">
              <Label htmlFor="color">{t('color')}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-10 w-20 cursor-pointer"
                />
                <Input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  placeholder="#FF6B6B"
                  pattern="^#[0-9A-Fa-f]{6}$"
                  className="flex-1"
                />
              </div>

              {/* Color Presets */}
              <div className="flex flex-wrap gap-2 mt-2">
                {colorPresets.map((presetColor) => (
                  <button
                    key={presetColor}
                    type="button"
                    onClick={() => setColor(presetColor)}
                    className={`h-8 w-8 rounded-md border-2 ${
                      color === presetColor ? "border-foreground" : "border-transparent"
                    }`}
                    style={{ backgroundColor: presetColor }}
                    title={presetColor}
                  />
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="space-y-2">
              <Label>{t('preview')}</Label>
              <div className="flex items-center gap-3 rounded-lg border p-4">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ backgroundColor: color }}
                >
                  <IconComponent className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-medium">{name || t('categoryName')}</p>
                  <p className="text-xs text-muted-foreground capitalize">{transactionType}</p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              {tCommon('cancel')}
            </Button>
            <Button type="submit" disabled={isSubmitting || !name.trim()}>
              {isSubmitting ? tCommon('saving') : category ? tCommon('update') : tCommon('create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
