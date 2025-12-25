"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { User, Lock, Globe, DollarSign, Bell, ArrowRightLeft } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const settingsMenu = [
  { id: "account", label: "My Account", icon: User, href: "/settings" },
  { id: "password", label: "Password", icon: Lock, href: "/settings/password" },
  { id: "language", label: "Language", icon: Globe, href: "/settings/language" },
  { id: "currency", label: "Currency", icon: DollarSign, href: "/settings/currency" },
  { id: "exchange-rates", label: "Exchange Rates", icon: ArrowRightLeft, href: "/settings/exchange-rates" },
  { id: "notifications", label: "Notifications", icon: Bell, href: "/settings/notifications" },
]

export function SettingsSidebar() {
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === "/settings") {
      return pathname === "/settings"
    }
    return pathname.startsWith(href)
  }

  return (
    <Card className="h-fit">
      <CardContent className="p-2">
        <nav className="space-y-1">
          {settingsMenu.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive(item.href)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          ))}
        </nav>
      </CardContent>
    </Card>
  )
}
