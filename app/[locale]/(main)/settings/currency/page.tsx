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
import { useTranslations } from "next-intl"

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
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')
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
        toast.error(t('currencySettings.errorLoading'))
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
        toast.success(result.message || t('currencySettings.saveSuccess'))
      } else {
        toast.error(result.error || t('currencySettings.saveError'))
      }
    } catch (error) {
      console.error('Error saving currency settings:', error)
      toast.error(t('currencySettings.saveError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <SettingsLayout title={t('title')} breadcrumb={t('currencySettings.title')}>
        <div className="flex justify-center items-center min-h-[400px]">{tCommon('loading')}</div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title={t('title')} breadcrumb={t('currencySettings.title')}>
      <div className="space-y-6">
        {/* Primary Currency */}
        <Card>
          <CardHeader>
            <CardTitle>{t('currencySettings.title')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('currencySettings.description')}</p>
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
                <p className="text-sm text-muted-foreground">{t('currencySettings.currentPrimary')}</p>
              </div>
            </div>

            {/* Currency Search */}
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t('currencySettings.searchPlaceholder')}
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
            <CardTitle>{t('currencySettings.displaySettings')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('currencySettings.displayDescription')}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Preview */}
            <div className="rounded-lg border p-4 text-center">
              <p className="text-sm text-muted-foreground mb-2">{t('currencySettings.preview')}</p>
              <p className="text-3xl font-bold">{formatExample()}</p>
            </div>

            {/* Currency Format */}
            <div className="space-y-3">
              <Label>{t('currencySettings.format')}</Label>
              <RadioGroup
                value={currencyFormat}
                onValueChange={setCurrencyFormat}
                className="grid gap-2 sm:grid-cols-2"
              >
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="symbol-before" />
                  <span>{t('currencySettings.symbolBefore')}: {selectedCurrencyData?.symbol} 1,234.56</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="symbol-after" />
                  <span>{t('currencySettings.symbolAfter')}: 1,234.56 {selectedCurrencyData?.symbol}</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="code-before" />
                  <span>{t('currencySettings.codeBefore')}: {selectedCurrencyData?.code} 1,234.56</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="code-after" />
                  <span>{t('currencySettings.codeAfter')}: 1,234.56 {selectedCurrencyData?.code}</span>
                </label>
              </RadioGroup>
            </div>

            {/* Separators */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-3">
                <Label>{t('currencySettings.decimalSeparator')}</Label>
                <RadioGroup value={decimalSeparator} onValueChange={setDecimalSeparator}>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="period" />
                    <span>{t('currencySettings.period')} (.) - 1,234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="comma" />
                    <span>{t('currencySettings.comma')} (,) - 1.234,56</span>
                  </label>
                </RadioGroup>
              </div>

              <div className="space-y-3">
                <Label>{t('currencySettings.thousandSeparator')}</Label>
                <RadioGroup value={thousandSeparator} onValueChange={setThousandSeparator}>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="comma" />
                    <span>{t('currencySettings.comma')} (,) - 1,234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="period" />
                    <span>{t('currencySettings.period')} (.) - 1.234,56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="space" />
                    <span>{t('currencySettings.space')} - 1 234.56</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                    <RadioGroupItem value="none" />
                    <span>{t('currencySettings.none')} - 1234.56</span>
                  </label>
                </RadioGroup>
              </div>
            </div>

            {/* Decimal Places */}
            <div className="space-y-2">
              <Label>{t('currencySettings.decimalPlaces')}</Label>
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
            <CardTitle>{t('currencySettings.multiCurrency')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('currencySettings.multiCurrencyDescription')}</p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('currencySettings.enableMulti')}</Label>
                <p className="text-sm text-muted-foreground">{t('currencySettings.multiCurrencyDescription')}</p>
              </div>
              <Switch checked={multiCurrencyEnabled} onCheckedChange={setMultiCurrencyEnabled} />
            </div>

            {multiCurrencyEnabled && (
              <div className="space-y-4">
                <Label>{t('currencySettings.secondaryCurrencies')}</Label>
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
                    <SelectValue placeholder={t('currencySettings.addCurrency')} />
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
            <CardTitle>{t('currencySettings.exchangeRates')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>{t('currencySettings.autoUpdate')}</Label>
                <p className="text-sm text-muted-foreground">{t('currencySettings.autoUpdateDescription')}</p>
              </div>
              <Switch checked={autoUpdateRates} onCheckedChange={setAutoUpdateRates} />
            </div>

            {autoUpdateRates && (
              <div className="flex items-center gap-4">
                <div className="space-y-2">
                  <Label>{t('currencySettings.updateFrequency')}</Label>
                  <Select value={updateFrequency} onValueChange={setUpdateFrequency}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="realtime">{t('currencySettings.realtime')}</SelectItem>
                      <SelectItem value="daily">{t('currencySettings.daily')}</SelectItem>
                      <SelectItem value="weekly">{t('currencySettings.weekly')}</SelectItem>
                      <SelectItem value="manual">{t('currencySettings.manual')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground">{t('currencySettings.lastUpdated')}</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                  <RefreshCw className="h-4 w-4" />
                  {t('currencySettings.updateNow')}
                </Button>
              </div>
            )}

            {/* Info Box */}
            <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
              <AlertCircle className="h-5 w-5 text-muted-foreground mt-0.5" />
              <p className="text-sm text-muted-foreground">
                {t('currencySettings.ratesDisclaimer')}
              </p>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline">{tCommon('cancel')}</Button>
              <Button onClick={handleSave} disabled={isSubmitting}>
                {isSubmitting ? t('currencySettings.saving') : t('currencySettings.saveChanges')}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </SettingsLayout>
  )
}
