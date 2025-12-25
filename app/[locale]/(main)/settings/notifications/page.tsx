"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Bell, Mail, MessageSquare } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { toast } from "sonner"
import { updateNotificationSettings } from "@/app/actions/notification"
import { useTranslations } from "next-intl"

interface NotificationSetting {
  id: string
  label: string
  enabled: boolean
  threshold?: number | string
  alwaysOn?: boolean
}

export default function NotificationsSettingsPage() {
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Notification Channels
  const [pushEnabled, setPushEnabled] = useState(true)
  const [emailEnabled, setEmailEnabled] = useState(true)
  const [smsEnabled, setSmsEnabled] = useState(false)

  // Quiet Hours
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false)
  const [quietHoursStart, setQuietHoursStart] = useState("22:00")
  const [quietHoursEnd, setQuietHoursEnd] = useState("07:00")
  const [weekendsOnly, setWeekendsOnly] = useState(false)

  // Digest Settings
  const [digestMode, setDigestMode] = useState<"daily" | "weekly" | "realtime">("daily")
  const [digestTime, setDigestTime] = useState("morning")
  const [digestDay, setDigestDay] = useState("monday")

  // Transaction Notifications
  const getTransactionSettings = (): NotificationSetting[] => [
    { id: "new-income", label: t('notificationSettings.newIncome'), enabled: true, threshold: 0 },
    { id: "new-expense", label: t('notificationSettings.newExpense'), enabled: true, threshold: 0 },
    { id: "large-expense", label: t('notificationSettings.largeExpense'), enabled: true, threshold: 1000, alwaysOn: true },
  ]

  const getAccountSettings = (): NotificationSetting[] => [
    { id: "low-balance", label: t('notificationSettings.lowBalance'), enabled: true, threshold: 100 },
    { id: "card-added", label: t('notificationSettings.cardAdded'), enabled: true, alwaysOn: true },
    { id: "card-removed", label: t('notificationSettings.cardRemoved'), enabled: true, alwaysOn: true },
  ]

  const getSecuritySettings = (): NotificationSetting[] => [
    { id: "new-login", label: t('notificationSettings.newLogin'), enabled: true, alwaysOn: true },
    { id: "password-changed", label: t('notificationSettings.passwordChanged'), enabled: true, alwaysOn: true },
    { id: "email-changed", label: t('notificationSettings.emailChanged'), enabled: true, alwaysOn: true },
    { id: "profile-updated", label: t('notificationSettings.profileUpdated'), enabled: true },
  ]

  const getBudgetSettings = (): NotificationSetting[] => [
    { id: "budget-threshold", label: t('notificationSettings.budgetThreshold'), enabled: true, threshold: 80 },
    { id: "goal-progress", label: t('notificationSettings.goalProgress'), enabled: true },
    { id: "budget-exceeded", label: t('notificationSettings.budgetExceeded'), enabled: true },
  ]

  const getSystemSettings = (): NotificationSetting[] => [
    { id: "app-updates", label: t('notificationSettings.appUpdates'), enabled: true },
    { id: "important-only", label: t('notificationSettings.importantOnly'), enabled: true },
    { id: "export-reminders", label: t('notificationSettings.exportReminders'), enabled: true },
  ]

  const [transactionSettings, setTransactionSettings] = useState<NotificationSetting[]>(getTransactionSettings())
  const [accountSettings, setAccountSettings] = useState<NotificationSetting[]>(getAccountSettings())
  const [securitySettings, setSecuritySettings] = useState<NotificationSetting[]>(getSecuritySettings())
  const [budgetSettings, setBudgetSettings] = useState<NotificationSetting[]>(getBudgetSettings())
  const [systemSettings, setSystemSettings] = useState<NotificationSetting[]>(getSystemSettings())

  // Load settings on mount
  useEffect(() => {
    async function loadSettings() {
      setLoading(true)
      try {
        const response = await fetch('/api/settings/notifications')
        const data = await response.json()

        if (data && !data.error) {
          setPushEnabled(data.push_enabled ?? true)
          setEmailEnabled(data.email_enabled ?? true)
          setSmsEnabled(data.sms_enabled ?? false)
          setQuietHoursEnabled(data.quiet_hours_enabled ?? false)
          setQuietHoursStart(data.quiet_hours_start || "22:00")
          setQuietHoursEnd(data.quiet_hours_end || "07:00")
          setDigestMode(data.digest_mode || "daily")
          setWeekendsOnly(data.weekends_only ?? false)
          setDigestTime(data.digest_time || "morning")
          setDigestDay(data.digest_day || "monday")

          // Load notification settings if they exist
          if (data.transaction_settings) {
            setTransactionSettings(data.transaction_settings)
          }
          if (data.account_settings) {
            setAccountSettings(data.account_settings)
          }
          if (data.security_settings) {
            setSecuritySettings(data.security_settings)
          }
          if (data.budget_settings) {
            setBudgetSettings(data.budget_settings)
          }
          if (data.system_settings) {
            setSystemSettings(data.system_settings)
          }
        }
      } catch (error) {
        console.error('Error loading notification settings:', error)
        toast.error(t('notificationSettings.errorLoading'))
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSave = async () => {
    setIsSubmitting(true)
    try {
      const result = await updateNotificationSettings({
        push_enabled: pushEnabled,
        email_enabled: emailEnabled,
        sms_enabled: smsEnabled,
        quiet_hours_enabled: quietHoursEnabled,
        quiet_hours_start: quietHoursStart,
        quiet_hours_end: quietHoursEnd,
        weekends_only: weekendsOnly,
        digest_mode: digestMode,
        digest_time: digestTime,
        digest_day: digestDay,
        transaction_settings: transactionSettings,
        account_settings: accountSettings,
        security_settings: securitySettings,
        budget_settings: budgetSettings,
        system_settings: systemSettings,
      })

      if (result.success) {
        toast.success(result.message || t('notificationSettings.saveSuccess'))
      } else {
        toast.error(result.error || t('notificationSettings.saveError'))
      }
    } catch (error) {
      console.error('Error saving notification settings:', error)
      toast.error(t('notificationSettings.saveError'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDisableAll = () => {
    setPushEnabled(false)
    setEmailEnabled(false)
    setSmsEnabled(false)
    toast.success(t('notificationSettings.allDisabled'))
  }

  const handleResetDefaults = () => {
    setPushEnabled(true)
    setEmailEnabled(true)
    setSmsEnabled(false)
    setQuietHoursEnabled(false)
    setDigestMode("daily")
    setWeekendsOnly(false)
    setDigestTime("morning")
    setDigestDay("monday")

    // Reset notification settings
    setTransactionSettings(getTransactionSettings())
    setAccountSettings(getAccountSettings())
    setSecuritySettings(getSecuritySettings())
    setBudgetSettings(getBudgetSettings())
    setSystemSettings(getSystemSettings())

    toast.success(t('notificationSettings.resetSuccess'))
  }

  const toggleSetting = (
    settings: NotificationSetting[],
    setSettings: React.Dispatch<React.SetStateAction<NotificationSetting[]>>,
    id: string
  ) => {
    setSettings(settings.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s))
  }

  const updateThreshold = (
    settings: NotificationSetting[],
    setSettings: React.Dispatch<React.SetStateAction<NotificationSetting[]>>,
    id: string,
    threshold: number | string
  ) => {
    setSettings(settings.map(s => s.id === id ? { ...s, threshold } : s))
  }

  if (loading) {
    return (
      <SettingsLayout title={t('title')} breadcrumb={t('notificationSettings.title')}>
        <div className="flex justify-center items-center min-h-[400px]">{tCommon('loading')}</div>
      </SettingsLayout>
    )
  }

  const renderSettingRow = (
    setting: NotificationSetting,
    settings: NotificationSetting[],
    setSettings: React.Dispatch<React.SetStateAction<NotificationSetting[]>>,
  ) => (
    <div key={setting.id} className="flex items-center justify-between py-3">
      <div className="flex-1">
        <Label className={setting.alwaysOn ? "text-muted-foreground" : ""}>{setting.label}</Label>
        {setting.alwaysOn && <p className="text-xs text-muted-foreground">{t('notificationSettings.alwaysEnabled')}</p>}
      </div>
      <div className="flex items-center gap-3">
        {setting.threshold !== undefined && setting.enabled && (
          <div className="flex items-center gap-1">
            {typeof setting.threshold === "number" ? (
              <>
                <span className="text-sm text-muted-foreground">$</span>
                <Input
                  type="number"
                  value={setting.threshold}
                  onChange={(e) =>
                    updateThreshold(settings, setSettings, setting.id, Number.parseInt(e.target.value) || 0)
                  }
                  className="w-20 h-8"
                  min="0"
                />
              </>
            ) : (
              <>
                <Input
                  type="number"
                  value={setting.threshold}
                  onChange={(e) => updateThreshold(settings, setSettings, setting.id, e.target.value)}
                  className="w-16 h-8"
                  min="0"
                  max="100"
                />
                <span className="text-sm text-muted-foreground">%</span>
              </>
            )}
          </div>
        )}
        <Switch
          checked={setting.enabled}
          onCheckedChange={() => toggleSetting(settings, setSettings, setting.id)}
          disabled={setting.alwaysOn}
        />
      </div>
    </div>
  )

  return (
    <SettingsLayout title={t('title')} breadcrumb={t('notificationSettings.title')}>
      <div className="space-y-6">
        {/* Notification Channels */}
        <Card>
          <CardHeader>
            <CardTitle>{t('notificationSettings.title')}</CardTitle>
            <p className="text-sm text-muted-foreground">{t('notificationSettings.description')}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Bell className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{t('notificationSettings.push')}</p>
                  <p className="text-sm text-muted-foreground">{t('notificationSettings.pushDescription')}</p>
                </div>
              </div>
              <Switch checked={pushEnabled} onCheckedChange={setPushEnabled} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Mail className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{t('notificationSettings.email')}</p>
                  <p className="text-sm text-muted-foreground">{t('notificationSettings.emailDescription')}</p>
                </div>
              </div>
              <Switch checked={emailEnabled} onCheckedChange={setEmailEnabled} />
            </div>

            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <MessageSquare className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-medium">{t('notificationSettings.sms')}</p>
                  <p className="text-sm text-muted-foreground">{t('notificationSettings.smsDescription')}</p>
                </div>
              </div>
              <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>{t('notificationSettings.preferences')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Transaction Notifications */}
            <div>
              <h4 className="font-medium mb-2">{t('notificationSettings.transactions')}</h4>
              <div className="divide-y">
                {transactionSettings.map((s) => renderSettingRow(s, transactionSettings, setTransactionSettings))}
              </div>
            </div>

            {/* Account Notifications */}
            <div>
              <h4 className="font-medium mb-2">{t('notificationSettings.account')}</h4>
              <div className="divide-y">
                {accountSettings.map((s) => renderSettingRow(s, accountSettings, setAccountSettings))}
              </div>
            </div>

            {/* Security Notifications */}
            <div>
              <h4 className="font-medium mb-2">{t('notificationSettings.security')}</h4>
              <div className="divide-y">
                {securitySettings.map((s) => renderSettingRow(s, securitySettings, setSecuritySettings))}
              </div>
            </div>

            {/* Budget & Goals */}
            <div>
              <h4 className="font-medium mb-2">{t('notificationSettings.budget')}</h4>
              <div className="divide-y">
                {budgetSettings.map((s) => renderSettingRow(s, budgetSettings, setBudgetSettings))}
              </div>
            </div>

            {/* System & Updates */}
            <div>
              <h4 className="font-medium mb-2">{t('notificationSettings.system')}</h4>
              <div className="divide-y">
                {systemSettings.map((s) => renderSettingRow(s, systemSettings, setSystemSettings))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>{t('notificationSettings.schedule')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Quiet Hours */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>{t('notificationSettings.quietHours')}</Label>
                  <p className="text-sm text-muted-foreground">{t('notificationSettings.quietHoursDescription')}</p>
                </div>
                <Switch checked={quietHoursEnabled} onCheckedChange={setQuietHoursEnabled} />
              </div>

              {quietHoursEnabled && (
                <div className="pl-4 border-l-2 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="space-y-1">
                      <Label>{t('notificationSettings.startTime')}</Label>
                      <Input
                        type="time"
                        value={quietHoursStart}
                        onChange={(e) => setQuietHoursStart(e.target.value)}
                        className="w-32"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>{t('notificationSettings.endTime')}</Label>
                      <Input
                        type="time"
                        value={quietHoursEnd}
                        onChange={(e) => setQuietHoursEnd(e.target.value)}
                        className="w-32"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch checked={weekendsOnly} onCheckedChange={setWeekendsOnly} />
                    <Label>{t('notificationSettings.weekendsOnly')}</Label>
                  </div>
                </div>
              )}
            </div>

            {/* Digest Settings */}
            <div className="space-y-4 pt-4 border-t">
              <Label>{t('notificationSettings.digest')}</Label>
              <p className="text-sm text-muted-foreground">{t('notificationSettings.digestDescription')}</p>
              <RadioGroup value={digestMode} onValueChange={(value: "daily" | "weekly" | "realtime") => setDigestMode(value)} className="space-y-2">
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="realtime" />
                  <span>{t('notificationSettings.realtime')}</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="daily" />
                  <div className="flex items-center gap-2 flex-1">
                    <span>{t('notificationSettings.dailyDigest')}</span>
                    {digestMode === "daily" && (
                      <Select value={digestTime} onValueChange={setDigestTime}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="morning">{t('notificationSettings.morning')}</SelectItem>
                          <SelectItem value="afternoon">{t('notificationSettings.afternoon')}</SelectItem>
                          <SelectItem value="evening">{t('notificationSettings.evening')}</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="weekly" />
                  <div className="flex items-center gap-2 flex-1">
                    <span>{t('notificationSettings.weeklyDigest')}</span>
                    {digestMode === "weekly" && (
                      <Select value={digestDay} onValueChange={setDigestDay}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monday">{t('notificationSettings.monday')}</SelectItem>
                          <SelectItem value="tuesday">{t('notificationSettings.tuesday')}</SelectItem>
                          <SelectItem value="wednesday">{t('notificationSettings.wednesday')}</SelectItem>
                          <SelectItem value="thursday">{t('notificationSettings.thursday')}</SelectItem>
                          <SelectItem value="friday">{t('notificationSettings.friday')}</SelectItem>
                          <SelectItem value="saturday">{t('notificationSettings.saturday')}</SelectItem>
                          <SelectItem value="sunday">{t('notificationSettings.sunday')}</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </label>
              </RadioGroup>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive bg-transparent"
              onClick={handleDisableAll}
            >
              {t('notificationSettings.disableAll')}
            </Button>
            <Button variant="outline" onClick={handleResetDefaults}>
              {t('notificationSettings.resetDefaults')}
            </Button>
          </div>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? t('notificationSettings.saving') : t('notificationSettings.savePreferences')}
          </Button>
        </div>
      </div>
    </SettingsLayout>
  )
}
