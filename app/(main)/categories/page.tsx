"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { CategoryModal } from "@/components/finance/category-modal"
import { Plus, Pencil, Trash2, AlertTriangle } from "lucide-react"
import * as LucideIcons from "lucide-react"
import { toast } from "sonner"
import type { CategoryWithCount } from "@/lib/interfaces/category.interface"

export default function CategoriesPage() {
  const [activeTab, setActiveTab] = useState<"expense" | "income">("expense")
  const [categories, setCategories] = useState<CategoryWithCount[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<CategoryWithCount | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingCategory, setDeletingCategory] = useState<CategoryWithCount | null>(null)

  const fetchCategories = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(`/api/categories?type=${activeTab}`)
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
      } else {
        toast.error("Failed to load categories")
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast.error("Failed to load categories")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [activeTab])

  const handleCreateOrUpdate = async (data: {
    name: string
    icon: string
    color: string
    transactionType: "income" | "expense"
  }) => {
    try {
      if (editingCategory) {
        // Update existing category
        const response = await fetch(`/api/categories/${editingCategory.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: data.name,
            icon: data.icon,
            color: data.color,
          }),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || "Failed to update category")
        }

        toast.success("Category updated successfully")
      } else {
        // Create new category
        const response = await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        })

        if (!response.ok) {
          const error = await response.json()
          throw new Error(error.error || "Failed to create category")
        }

        toast.success("Category created successfully")
      }

      fetchCategories()
      setEditingCategory(null)
    } catch (error) {
      console.error("Error saving category:", error)
      toast.error(error instanceof Error ? error.message : "Failed to save category")
      throw error
    }
  }

  const handleDelete = async () => {
    if (!deletingCategory) return

    try {
      const response = await fetch(`/api/categories/${deletingCategory.id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to delete category")
      }

      toast.success("Category deleted successfully")
      fetchCategories()
      setDeleteDialogOpen(false)
      setDeletingCategory(null)
    } catch (error) {
      console.error("Error deleting category:", error)
      toast.error(error instanceof Error ? error.message : "Failed to delete category")
    }
  }

  const openEditModal = (category: CategoryWithCount) => {
    setEditingCategory(category)
    setModalOpen(true)
  }

  const openDeleteDialog = (category: CategoryWithCount) => {
    setDeletingCategory(category)
    setDeleteDialogOpen(true)
  }

  const openCreateModal = () => {
    setEditingCategory(null)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
        <p className="text-muted-foreground">
          Manage your transaction categories. Create custom categories or edit existing ones.
        </p>
      </div>

      <div className="space-y-6">
        {/* Header with Add Button */}
        <div className="flex items-center justify-between">
          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "expense" | "income")} className="flex-1">
            <TabsList>
              <TabsTrigger value="expense">Expense Categories</TabsTrigger>
              <TabsTrigger value="income">Income Categories</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button onClick={openCreateModal} className="ml-4">
            <Plus className="mr-2 h-4 w-4" />
            Add Category
          </Button>
        </div>

        {/* Categories List */}
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-24 rounded bg-muted" />
                      <div className="h-3 w-16 rounded bg-muted" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center p-12 text-center">
              <div className="rounded-full bg-muted p-3 mb-4">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-semibold text-lg mb-1">No categories yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first {activeTab} category to get started
              </p>
              <Button onClick={openCreateModal}>
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const IconComponent = (LucideIcons as any)[category.icon] || LucideIcons.Tag

              return (
                <Card key={category.id} className="group relative overflow-hidden hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
                        style={{ backgroundColor: category.color }}
                      >
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold truncate">{category.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {category.transactionCount} {category.transactionCount === 1 ? "transaction" : "transactions"}
                        </p>
                        {category.isDefault && (
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary mt-1">
                            Default
                          </span>
                        )}
                      </div>

                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => openEditModal(category)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => openDeleteDialog(category)}
                          disabled={category.isDefault}
                          title={category.isDefault ? "Cannot delete default categories" : "Delete category"}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>

      {/* Category Modal */}
      <CategoryModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSave={handleCreateOrUpdate}
        category={editingCategory}
        defaultType={activeTab}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Category
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deletingCategory && deletingCategory.transactionCount > 0 ? (
                <>
                  Cannot delete &quot;{deletingCategory.name}&quot; because it has{" "}
                  <strong>{deletingCategory.transactionCount} associated transaction
                  {deletingCategory.transactionCount > 1 ? "s" : ""}</strong>.
                  <br /><br />
                  Please reassign or delete those transactions first.
                </>
              ) : (
                <>
                  Are you sure you want to delete &quot;{deletingCategory?.name}&quot;?
                  <br />
                  This action cannot be undone.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            {deletingCategory && deletingCategory.transactionCount === 0 && (
              <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                Delete
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
