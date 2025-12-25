"use client"

import { useState, useEffect } from "react"
import { Search, AlertCircle, RefreshCw, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { toast } from "sonner"
import { updateCurrencySettings } from "@/app/actions/user"
import { cn } from "@/lib/utils"

const popularCurrencies = [
  { code: "USD", name: "United States Dollar", symbol: "$", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", symbol: "€", flag: "🇪🇺" },
  { code: "GBP", name: "British Pound", symbol: "£", flag: "🇬🇧" },
  { code: "PEN", name: "Peruvian Sol", symbol: "S/", flag: "🇵🇪" },
  { code: "JPY", name: "Japanese Yen", symbol: "¥", flag: "🇯🇵" },
  { code: "IDR", name: "Indonesian Rupiah", symbol: "Rp", flag: "🇮🇩" },
  { code: "CNY", name: "Chinese Yuan", symbol: "¥", flag: "🇨🇳" },
  { code: "INR", name: "Indian Rupee", symbol: "₹", flag: "🇮🇳" },
  { code: "BRL", name: "Brazilian Real", symbol: "R$", flag: "🇧🇷" },
  { code: "MXN", name: "Mexican Peso", symbol: "$", flag: "🇲🇽" },
  { code: "ARS", name: "Argentine Peso", symbol: "$", flag: "🇦🇷" },
  { code: "CLP", name: "Chilean Peso", symbol: "$", flag: "🇨🇱" },
  { code: "COP", name: "Colombian Peso", symbol: "$", flag: "🇨🇴" },
  { code: "AUD", name: "Australian Dollar", symbol: "$", flag: "🇦🇺" },
  { code: "CAD", name: "Canadian Dollar", symbol: "$", flag: "🇨🇦" },
]

export default function CurrencySettingsPage() {
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCurrency, setSelectedCurrency] = useState("USD")
  const [currencyFormat, setCurrencyFormat] = useState("symbol-before")
  const [decimalSeparator, setDecimalSeparator] = useState("period")
  const [thousandSeparator, setThousandSeparator] = useState("comma")
  const [decimalPlaces, setDecimalPlaces] = useState("2")
  const [multiCurrencyEnabled, setMultiCurrencyEnabled] = useState(false)
  const [secondaryCurrencies, setSecondaryCurrencies] = useState<string[]>(["EUR"])
  const [autoUpdateRates, setAutoUpdateRates] = useState(true)
  const [updateFrequency, setUpdateFrequency] = useState("daily")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load user settings on mount
  useEffect(() => {
    async function loadSettings() {
      setLoading(true)
      try {
        const response = await fetch('/api/user')
        const userData = await response.json()

        if (userData && !userData.error) {
          setSelectedCurrency(userData.currency || "USD")

          // Map DB format to UI format (snake_case to kebab-case)
          const formatMap: Record<string, string> = {
            "symbol_before": "symbol-before",
            "symbol_after": "symbol-after",
            "code_before": "code-before",
            "code_after": "code-after",
          }
          setCurrencyFormat(formatMap[userData.currency_display] || "symbol-before")

          // Map separators
          setDecimalSeparator(userData.decimal_separator === "." ? "period" : "comma")

          const thousandMap: Record<string, string> = {
            ",": "comma",
            ".": "period",
            " ": "space",
            "": "none",
          }
          setThousandSeparator(thousandMap[userData.thousand_separator] || "comma")

          setDecimalPlaces(userData.decimal_places?.toString() || "2")
        }
      } catch (error) {
        console.error('Error loading currency settings:', error)
        toast.error('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const filteredCurrencies = popularCurrencies.filter(
    (c) =>
      c.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.name.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const selectedCurrencyData = popularCurrencies.find((c) => c.code === selectedCurrency)

  const formatExample = () => {
    const value = 1234.56
    const symbol = selectedCurrencyData?.symbol || "$"
    const decimal = decimalSeparator === "period" ? "." : ","
    const thousand =
      thousandSeparator === "comma"
        ? ","
        : thousandSeparator === "period"
          ? "."
          : thousandSeparator === "space"
            ? " "
            : ""

    const formatted = value
      .toFixed(Number.parseInt(decimalPlaces))
      .replace(".", decimal)
      .replace(/\B(?=(\d{3})+(?!\d))/g, thousand)

    switch (currencyFormat) {
      case "symbol-before":
        return `${symbol}${formatted}`
      case "symbol-after":
        return `${formatted} ${symbol}`
      case "code-before":
        return `${selectedCurrency} ${formatted}`
      case "code-after":
        return `${formatted} ${selectedCurrency}`
      default:
        return `${symbol}${formatted}`
    }
  }

  const handleAddSecondaryCurrency = (code: string) => {
    if (!secondaryCurrencies.includes(code) && code !== selectedCurrency) {
      setSecondaryCurrencies([...secondaryCurrencies, code])
    }
  }

  const handleRemoveSecondaryCurrency = (code: string) => {
    setSecondaryCurrencies(secondaryCurrencies.filter((c) => c !== code))
  }

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      // Map UI format to DB format (kebab-case to snake_case)
      const formatMap: Record<string, string> = {
        "symbol-before": "symbol_before",
        "symbol-after": "symbol_after",
        "code-before": "code_before",
        "code-after": "code_after",
      }

      // Map separators
      const decimal = decimalSeparator === "period" ? "." : ","

      const thousandMap: Record<string, string> = {
        "comma": ",",
        "period": ".",
        "space": " ",
        "none": "",
      }
      const thousand = thousandMap[thousandSeparator] || ","

      const result = await updateCurrencySettings({
        currency: selectedCurrency,
        currency_display: formatMap[currencyFormat] || "symbol_before",
        decimal_separator: decimal,
        thousand_separator: thousand,
        decimal_places: parseInt(decimalPlaces),
      })

      if (result.success) {
        toast.success(result.message || 'Currency settings updated successfully')
      } else {
        toast.error(result.error || 'Failed to update currency settings')
      }
    } catch (error) {
      console.error('Error saving currency settings:', error)
      toast.error('Failed to save currency settings')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <SettingsLayout title="Settings" breadcrumb="Currency">
        <div className="flex justify-center items-center min-h-[400px]">Loading settings...</div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title="Settings" breadcrumb="Currency">
      <div className="space-y-6">
        {/* Primary Currency */}
        <Card>
          <CardHeader>
            <CardTitle>Currency</CardTitle>
            <p className="text-sm text-muted-foreground">Manage currency preferences and display settings.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Currency Display */}
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-3xl font-bold text-primary">
                {selectedCurrencyData?.symbol}
              </div>
              <div>
                <p className="font-semibold">
                  {selectedCurrencyData?.name} ({selectedCurrencyData?.code})
                </p>
                <p className="text-sm text-muted-foreground">Current primary currency</p>
              </div>
            </div>

            {/* Currency Search */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search currencies..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>

              {/* Currency Grid */}
              <div className="grid gap-2 sm:grid-cols-2">
                {filteredCurrencies.map((currency) => (
                  <button
                    key={currency.code}
                    onClick={() => setSelectedCurrency(currency.code)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-muted",
                      selectedCurrency === currency.code && "border-primary bg-primary/5",
                    )}
                  >
                    <span className="text-xl">{currency.flag}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {currency.code} - {currency.name}
                      </p>
                    </div>
                    <span className="text-lg font-semibold text-muted-foreground">{currency.symbol}</span>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Display Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Display Settings</CardTitle>
            <p className="text-sm text-muted-foreground">Configure how currency values are displayed.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Preview */}
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">Preview</p>
              <p className="text-3xl font-bold">{formatExample()}</p>
            </div>

            {/* Currency Format */}
            <div className="space-y-3">
              <Label>Currency Format</Label>
              <RadioGroup
                value={currencyFormat}
                onValueChange={setCurrencyFormat}
                className="grid gap-2 sm:grid-cols-2"
              >
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="symbol-before" />
                  <span>{`Symbol before: ${selectedCurrencyData?.symbol} 1,234.56`}</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="symbol-after" />
                  <span>{`Symbol after: 1,234.56 ${selectedCurrencyData?.symbol}`}</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="code-before" />
                  <span>{`Code before: ${selectedCurrencyData?.code} 1,234.56`}</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="code-after" />
                  <span>{`Code after: 1,234.56 ${selectedCurrencyData?.code}`}</span>
                </label>
              </RadioGroup>
            </div>

            {/* Separators */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <Label>Decimal Separator</Label>
                <RadioGroup value={decimalSeparator} onValueChange={setDecimalSeparator}>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="period" />
                    <span>Period (.) - 1,234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="comma" />
                    <span>Comma (,) - 1.234,56</span>
                  </label>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label>Thousand Separator</Label>
                <RadioGroup value={thousandSeparator} onValueChange={setThousandSeparator}>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="comma" />
                    <span>Comma (,) - 1,234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="period" />
                    <span>Period (.) - 1.234,56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="space" />
                    <span>Space - 1 234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="none" />
                    <span>None - 1234.56</span>
                  </label>
                </RadioGroup>
              </div>
            </div>

            {/* Decimal Places */}
            <div className="space-y-2">
              <Label>Decimal Places</Label>
              <Select value={decimalPlaces} onValueChange={setDecimalPlaces}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">0</SelectItem>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="4">4</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Multi-Currency Support */}
        <Card>
          <CardHeader>
            <CardTitle>Multi-Currency Support</CardTitle>
            <p className="text-sm text-muted-foreground">Track accounts in different currencies.</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Enable multi-currency accounts</Label>
                <p className="text-sm text-muted-foreground">Track accounts in different currencies</p>
              </div>
              <Switch checked={multiCurrencyEnabled} onCheckedChange={setMultiCurrencyEnabled} />
            </div>

            {multiCurrencyEnabled && (
              <div className="space-y-4">
                <Label>Secondary Currencies</Label>
                <div className="flex flex-wrap gap-2">
                  {secondaryCurrencies.map((code) => {
                    const currency = popularCurrencies.find((c) => c.code === code)
                    return (
                      <Badge key={code} variant="secondary" className="gap-1 pr-1">
                        {currency?.flag} {code}
                        <button
                          onClick={() => handleRemoveSecondaryCurrency(code)}
                          className="ml-1 rounded-full p-0.5 hover:bg-muted"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    )
                  })}
                </div>
                <Select onValueChange={handleAddSecondaryCurrency}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="+ Add Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {popularCurrencies
                      .filter((c) => c.code !== selectedCurrency && !secondaryCurrencies.includes(c.code))
                      .map((currency) => (
                        <SelectItem key={currency.code} value={currency.code}>
                          {currency.flag} {currency.code} - {currency.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Exchange Rate Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Exchange Rate Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Automatically update exchange rates</Label>
                <p className="text-sm text-muted-foreground">Keep rates current with market values</p>
              </div>
              <Switch checked={autoUpdateRates} onCheckedChange={setAutoUpdateRates} />
            </div>

            {autoUpdateRates && (
              <div className="flex items-center gap-4">
                <div className="space-y-2">
                  <Label>Update Frequency</Label>
                  <Select value={updateFrequency} onValueChange={setUpdateFrequency}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">Real-time</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">Last updated: Dec 8, 2025 at 10:30 AM</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <RefreshCw className="h-4 w-4" />
                  Update Now
                </Button>
              </div>
            )}

            {/* Info Box */}
            <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
              <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
              <p className="text-sm text-muted-foreground">
                Exchange rates are provided for reference only and may differ from actual market rates.
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline">Cancel</Button>
              <Button onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </SettingsLayout>
  )
}
