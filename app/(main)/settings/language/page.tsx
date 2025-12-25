"use client"

import { useState, useMemo, useEffect } from "react"
import { Search, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { toast } from "sonner"
import { updateLanguageSettings } from "@/app/actions/user"

const suggestedLanguages = [
  { code: "en", name: "English", native: "English", flag: "🇺🇸" },
  { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
  { code: "pt", name: "Portuguese", native: "Português", flag: "🇧🇷" },
]

const allLanguages = [
  { code: "ar", name: "Arabic", native: "العربية", flag: "🇸🇦" },
  { code: "de", name: "German", native: "Deutsch", flag: "🇩🇪" },
  { code: "fr", name: "French", native: "Français", flag: "🇫🇷" },
  { code: "hi", name: "Hindi", native: "हिन्दी", flag: "🇮🇳" },
  { code: "id", name: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "it", name: "Italian", native: "Italiano", flag: "🇮🇹" },
  { code: "ja", name: "Japanese", native: "日本語", flag: "🇯🇵" },
  { code: "ko", name: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "nl", name: "Dutch", native: "Nederlands", flag: "🇳🇱" },
  { code: "pl", name: "Polish", native: "Polski", flag: "🇵🇱" },
  { code: "ru", name: "Russian", native: "Русский", flag: "🇷🇺" },
  { code: "th", name: "Thai", native: "ไทย", flag: "🇹🇭" },
  { code: "tr", name: "Turkish", native: "Türkçe", flag: "🇹🇷" },
  { code: "vi", name: "Vietnamese", native: "Tiếng Việt", flag: "🇻🇳" },
  { code: "zh-CN", name: "Chinese Simplified", native: "中文 (简体)", flag: "🇨🇳" },
  { code: "zh-TW", name: "Chinese Traditional", native: "中文 (繁體)", flag: "🇹🇼" },
]

export default function LanguageSettingsPage() {
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedLanguage, setSelectedLanguage] = useState("en")
  const [useSystemSettings, setUseSystemSettings] = useState(false)
  const [dateFormat, setDateFormat] = useState("MM/DD/YYYY")
  const [timeFormat, setTimeFormat] = useState("12-hour")
  const [firstDayOfWeek, setFirstDayOfWeek] = useState("sunday")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Load user settings on mount
  useEffect(() => {
    async function loadSettings() {
      setLoading(true)
      try {
        const response = await fetch('/api/user')
        const userData = await response.json()

        if (userData && !userData.error) {
          setSelectedLanguage(userData.language || "en")
          setDateFormat(userData.date_format || "MM/DD/YYYY")

          // Map DB format to UI format
          const timeFormatMap: Record<string, string> = {
            "12h": "12-hour",
            "24h": "24-hour",
          }
          setTimeFormat(timeFormatMap[userData.time_format] || "12-hour")

          // Map first day of week (0=Sunday, 1=Monday, 6=Saturday)
          const dayMap: Record<number, string> = {
            0: "sunday",
            1: "monday",
            6: "saturday",
          }
          setFirstDayOfWeek(dayMap[userData.first_day_of_week] || "sunday")
        }
      } catch (error) {
        console.error('Error loading language settings:', error)
        toast.error('Failed to load settings')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const filteredLanguages = useMemo(() => {
    if (!searchQuery) return { suggested: suggestedLanguages, all: allLanguages }

    const query = searchQuery.toLowerCase()
    const filterFn = (lang: (typeof allLanguages)[0]) =>
      lang.name.toLowerCase().includes(query) || lang.native.toLowerCase().includes(query)

    return {
      suggested: suggestedLanguages.filter(filterFn),
      all: allLanguages.filter(filterFn),
    }
  }, [searchQuery])

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      // Map UI format to DB format
      const timeFormatMap: Record<string, string> = {
        "12-hour": "12h",
        "24-hour": "24h",
      }

      // Map first day of week (sunday=0, monday=1, saturday=6)
      const dayMap: Record<string, number> = {
        "sunday": 0,
        "monday": 1,
        "saturday": 6,
      }

      const result = await updateLanguageSettings({
        language: selectedLanguage,
        date_format: dateFormat,
        time_format: timeFormatMap[timeFormat] || "12h",
        first_day_of_week: dayMap[firstDayOfWeek] || 0,
      })

      if (result.success) {
        toast.success(result.message || 'Language settings updated successfully')
      } else {
        toast.error(result.error || 'Failed to update language settings')
      }
    } catch (error) {
      console.error('Error saving language settings:', error)
      toast.error('Failed to save language settings')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) {
    return (
      <SettingsLayout title="Settings" breadcrumb="Language">
        <div className="flex justify-center items-center min-h-[400px]">Loading settings...</div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title="Settings" breadcrumb="Language">
      <Card>
        <CardHeader>
          <CardTitle>Language</CardTitle>
          <p className="text-sm text-muted-foreground">Select your preferred language for the interface.</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search languages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Language List */}
          <RadioGroup value={selectedLanguage} onValueChange={setSelectedLanguage} className="space-y-4">
            {/* Suggested Languages */}
            {filteredLanguages.suggested.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Suggested</p>
                {filteredLanguages.suggested.map((lang) => (
                  <label
                    key={lang.code}
                    className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted transition-colors"
                  >
                    <RadioGroupItem value={lang.code} />
                    <span className="text-xl">{lang.flag}</span>
                    <span className="font-medium">{lang.native}</span>
                    {lang.name !== lang.native && <span className="text-muted-foreground">({lang.name})</span>}
                  </label>
                ))}
              </div>
            )}

            {/* All Languages */}
            {filteredLanguages.all.length > 0 && (
              <div className="space-y-2">
                <div className="border-t my-4" />
                <p className="text-sm font-medium text-muted-foreground">All Languages</p>
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {filteredLanguages.all.map((lang) => (
                    <label
                      key={lang.code}
                      className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted transition-colors"
                    >
                      <RadioGroupItem value={lang.code} />
                      <span className="text-xl">{lang.flag}</span>
                      <span className="font-medium">{lang.native}</span>
                      {lang.name !== lang.native && <span className="text-muted-foreground">({lang.name})</span>}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </RadioGroup>

          {/* Regional Format Section */}
          <div className="border-t pt-6 space-y-4">
            <h3 className="font-medium">Regional Format</h3>

            <div className="flex items-start space-x-3">
              <Checkbox
                id="systemSettings"
                checked={useSystemSettings}
                onCheckedChange={(checked) => setUseSystemSettings(checked as boolean)}
              />
              <Label htmlFor="systemSettings" className="text-sm cursor-pointer">
                Use system settings for date and time format
              </Label>
            </div>

            {!useSystemSettings && (
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select value={dateFormat} onValueChange={setDateFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                      <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                      <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Time Format</Label>
                  <Select value={timeFormat} onValueChange={setTimeFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12-hour">12-hour (AM/PM)</SelectItem>
                      <SelectItem value="24-hour">24-hour</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>First Day of Week</Label>
                  <Select value={firstDayOfWeek} onValueChange={setFirstDayOfWeek}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sunday">Sunday</SelectItem>
                      <SelectItem value="monday">Monday</SelectItem>
                      <SelectItem value="saturday">Saturday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

          {/* Info Box */}
          <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
            <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Changing the language will refresh the application to apply changes.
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
    </SettingsLayout>
  )
}
