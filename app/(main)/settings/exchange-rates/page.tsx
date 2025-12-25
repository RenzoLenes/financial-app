"use client"

import { useState, useEffect } from "react"
import { ArrowRight, Loader2, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { useUserStore } from "@/lib/stores/use-user-store"
import { getRequiredExchangeRates, setExchangeRate } from "@/app/actions/exchange-rate"
import { getCurrency } from "@/lib/constants/currencies"
import { toast } from "sonner"
import { formatDate } from "@/lib/utils/format"

interface ExchangeRateData {
  baseCurrency: string
  currencies: string[]
  rates: Array<{
    from: string
    to: string
    rate: number
    updatedAt: Date
  }>
  missingRates: string[]
}

export default function ExchangeRatesPage() {
  const { user } = useUserStore()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<ExchangeRateData | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [rates, setRates] = useState<Record<string, string>>({})

  useEffect(() => {
    fetchRates()
  }, [])

  const fetchRates = async () => {
    setLoading(true)
    try {
      const result = await getRequiredExchangeRates()
      if (result.success && result.data) {
        setData(result.data)

        // Inicializar valores de rates
        const initialRates: Record<string, string> = {}
        result.data.rates.forEach(r => {
          initialRates[r.from] = r.rate.toString()
        })
        setRates(initialRates)
      } else {
        toast.error(result.error || 'Failed to load exchange rates')
      }
    } catch (error) {
      console.error('Error fetching rates:', error)
      toast.error('Failed to load exchange rates')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRate = async (fromCurrency: string) => {
    if (!data) return

    const rateValue = parseFloat(rates[fromCurrency])
    if (isNaN(rateValue) || rateValue <= 0) {
      toast.error('Please enter a valid rate')
      return
    }

    setUpdating(fromCurrency)
    try {
      const result = await setExchangeRate({
        from_currency: fromCurrency,
        to_currency: data.baseCurrency,
        rate: rateValue
      })

      if (result.success) {
        toast.success('Exchange rate updated')
        fetchRates()
      } else {
        toast.error(result.error || 'Failed to update rate')
      }
    } catch (error) {
      console.error('Error updating rate:', error)
      toast.error('Failed to update rate')
    } finally {
      setUpdating(null)
    }
  }

  const handleRateChange = (currency: string, value: string) => {
    // Permitir solo números y punto decimal
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setRates(prev => ({ ...prev, [currency]: value }))
    }
  }

  if (loading) {
    return (
      <SettingsLayout title="Exchange Rates" breadcrumb="Exchange Rates">
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </SettingsLayout>
    )
  }

  if (!data) {
    return (
      <SettingsLayout title="Exchange Rates" breadcrumb="Exchange Rates">
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Failed to load exchange rates</p>
          </CardContent>
        </Card>
      </SettingsLayout>
    )
  }

  const baseCurrencyData = getCurrency(data.baseCurrency)

  return (
    <SettingsLayout title="Exchange Rates" breadcrumb="Exchange Rates">
      <Card>
        <CardHeader>
          <CardTitle>Exchange Rates</CardTitle>
          <p className="text-sm text-muted-foreground">
            Define rates to convert your multi-currency cards to {baseCurrencyData?.name || data.baseCurrency}
          </p>
        </CardHeader>
        <CardContent>
          {/* Base Currency Info */}
          <div className="mb-6 p-4 rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground mb-1">Your base currency</p>
            <div className="flex items-center gap-2">
              <span className="text-2xl">{baseCurrencyData?.flag}</span>
              <span className="text-lg font-semibold">{baseCurrencyData?.code}</span>
              <span className="text-muted-foreground">- {baseCurrencyData?.name}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              All foreign currencies will be converted to this currency
            </p>
          </div>

          {/* Exchange Rates List */}
          {data.currencies.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                All your cards use {baseCurrencyData?.code}. No exchange rates needed.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Create a card in a different currency to set up exchange rates.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {data.currencies.map((currency) => {
                const currencyData = getCurrency(currency)
                const existingRate = data.rates.find(r => r.from === currency)
                const currentRate = rates[currency] || existingRate?.rate.toString() || ''

                return (
                  <div key={currency} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{currencyData?.flag}</span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{currencyData?.code}</span>
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                            <span className="font-semibold">{baseCurrencyData?.code}</span>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {currencyData?.name} to {baseCurrencyData?.name}
                          </p>
                        </div>
                      </div>
                      {existingRate && (
                        <div className="text-right">
                          <p className="text-xs text-muted-foreground">Last updated</p>
                          <p className="text-xs font-medium">{formatDate(existingRate.updatedAt)}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-1">
                        <Label htmlFor={`rate-${currency}`} className="text-xs">
                          Exchange Rate
                        </Label>
                        <Input
                          id={`rate-${currency}`}
                          type="text"
                          placeholder="0.00"
                          value={currentRate}
                          onChange={(e) => handleRateChange(currency, e.target.value)}
                          disabled={updating === currency}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          1 {currencyData?.code} = {currentRate || '?'} {baseCurrencyData?.code}
                        </p>
                      </div>
                      <div className="flex items-end">
                        <Button
                          onClick={() => handleUpdateRate(currency)}
                          disabled={
                            updating === currency ||
                            !currentRate ||
                            currentRate === existingRate?.rate.toString()
                          }
                        >
                          {updating === currency ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              Updating...
                            </>
                          ) : existingRate ? (
                            <>
                              <RefreshCw className="h-4 w-4 mr-2" />
                              Update
                            </>
                          ) : (
                            'Set Rate'
                          )}
                        </Button>
                      </div>
                    </div>

                    {!existingRate && (
                      <div className="mt-2 p-2 rounded bg-yellow-500/10 border border-yellow-500/20">
                        <p className="text-xs text-yellow-600 dark:text-yellow-500">
                          ⚠️ No exchange rate set. Your dashboard totals won't include this card.
                        </p>
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Help Section */}
              <div className="mt-6 p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-2">
                  💡 Tips for setting exchange rates
                </p>
                <ul className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
                  <li>• Check current rates at <a href="https://www.xe.com" target="_blank" rel="noopener noreferrer" className="underline">xe.com</a> or google.com</li>
                  <li>• Update rates regularly for accurate totals</li>
                  <li>• Higher rate means the foreign currency is worth more</li>
                </ul>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </SettingsLayout>
  )
}
