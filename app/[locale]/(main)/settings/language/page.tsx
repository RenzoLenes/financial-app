"use client"

import { useState, useTransition } from "react"
import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from 'next/navigation'
import { Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { toast } from "sonner"

const languages = [
  { code: "en", name: "English", native: "English", flag: "🇺🇸" },
  { code: "es", name: "Spanish", native: "Español", flag: "🇪🇸" },
]

export default function LanguageSettingsPage() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const [selectedLanguage, setSelectedLanguage] = useState(locale)
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')

  function handleLanguageChange(newLocale: string) {
    setSelectedLanguage(newLocale)
  }

  function handleSave() {
    if (selectedLanguage !== locale) {
      startTransition(() => {
        // Replace current path with new locale
        const newPath = pathname.replace(`/${locale}`, `/${selectedLanguage}`)
        router.replace(newPath)
        toast.success(t('languageUpdated'))
      })
    }
  }

  return (
    <SettingsLayout title={t('title')} breadcrumb={t('language')}>
      <Card>
        <CardHeader>
          <CardTitle>{t('language')}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('selectLanguage')}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Language List */}
          <RadioGroup value={selectedLanguage} onValueChange={handleLanguageChange} className="space-y-3">
            {languages.map((lang) => (
              <label
                key={lang.code}
                className="flex items-center gap-3 rounded-lg border p-4 cursor-pointer hover:bg-muted transition-colors"
              >
                <RadioGroupItem value={lang.code} />
                <span className="text-2xl">{lang.flag}</span>
                <div className="flex flex-col">
                  <span className="font-medium">{lang.native}</span>
                  <span className="text-sm text-muted-foreground">{lang.name}</span>
                </div>
              </label>
            ))}
          </RadioGroup>

          {/* Info Box */}
          <div className="flex items-start gap-3 rounded-lg bg-muted p-4">
            <Info className="h-5 w-5 text-muted-foreground mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Changing the language will refresh the application to apply changes.
            </p>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" onClick={() => setSelectedLanguage(locale)}>
              {tCommon('cancel')}
            </Button>
            <Button onClick={handleSave} disabled={isPending || selectedLanguage === locale}>
              {isPending ? tCommon('saving') : tCommon('save')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </SettingsLayout>
  )
}
