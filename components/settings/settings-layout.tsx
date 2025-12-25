"use client"

import type React from "react"
import { ChevronRight } from "lucide-react"
import { SettingsSidebar } from "./settings-sidebar"

interface SettingsLayoutProps {
  children: React.ReactNode
  title: string
  breadcrumb: string
}

export function SettingsLayout({ children, title, breadcrumb }: SettingsLayoutProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
          <span>Settings</span>
          <ChevronRight className="h-4 w-4" />
          <span className="text-foreground">{breadcrumb}</span>
        </div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Sidebar Menu */}
        <SettingsSidebar />

        {/* Main Content */}
        <div className="lg:col-span-3">{children}</div>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">© 2025 Wealth Wave Inc. All rights reserved.</p>
        <div className="flex gap-4">
          <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
            Privacy Policy
          </a>
          <a href="#" className="text-sm text-muted-foreground hover:text-foreground">
            Terms of Service
          </a>
        </div>
      </div>
    </div>
  )
}
