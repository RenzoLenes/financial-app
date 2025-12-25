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

interface NotificationSetting {
  id: string
  label: string
  enabled: boolean
  threshold?: number | string
  alwaysOn?: boolean
}

export default function NotificationsSettingsPage() {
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
  const [transactionSettings, setTransactionSettings] = useState<NotificationSetting[]>([
    { id: "new-income", label: "New income received", enabled: true, threshold: 0 },
    { id: "new-expense", label: "New expense recorded", enabled: true, threshold: 0 },
    { id: "large-expense", label: "Large expense alert", enabled: true, threshold: 1000, alwaysOn: true },
  ])

  // Account Notifications
  const [accountSettings, setAccountSettings] = useState<NotificationSetting[]>([
    { id: "low-balance", label: "Low balance warning", enabled: true, threshold: 100 },
    { id: "card-added", label: "New card added", enabled: true, alwaysOn: true },
    { id: "card-removed", label: "Card removed", enabled: true, alwaysOn: true },
  ])

  // Security Notifications
  const [securitySettings, setSecuritySettings] = useState<NotificationSetting[]>([
    { id: "new-login", label: "New login detected", enabled: true, alwaysOn: true },
    { id: "password-changed", label: "Password changed", enabled: true, alwaysOn: true },
    { id: "email-changed", label: "Email address updated", enabled: true, alwaysOn: true },
    { id: "profile-updated", label: "Profile information updated", enabled: true },
  ])

  // Budget & Goals
  const [budgetSettings, setBudgetSettings] = useState<NotificationSetting[]>([
    { id: "budget-threshold", label: "Budget threshold reached", enabled: true, threshold: 80 },
    { id: "goal-progress", label: "Savings goal progress", enabled: true },
    { id: "budget-exceeded", label: "Budget exceeded", enabled: true },
  ])

  // System & Updates
  const [systemSettings, setSystemSettings] = useState<NotificationSetting[]>([
    { id: "app-updates", label: "App updates and new features", enabled: true },
    { id: "important-only", label: "Only important updates", enabled: true },
    { id: "export-reminders", label: "Data export reminders", enabled: true },
  ])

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
        toast.error('Failed to load settings')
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
        toast.success(result.message || 'Settings updated successfully')
      } else {
        toast.error(result.error || 'Failed to update settings')
      }
    } catch (error) {
      console.error('Error saving notification settings:', error)
      toast.error('Failed to save settings')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDisableAll = () => {
    setPushEnabled(false)
    setEmailEnabled(false)
    setSmsEnabled(false)
    toast.success('All notifications disabled')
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
    setTransactionSettings([
      { id: "new-income", label: "New income received", enabled: true, threshold: 0 },
      { id: "new-expense", label: "New expense recorded", enabled: true, threshold: 0 },
      { id: "large-expense", label: "Large expense alert", enabled: true, threshold: 1000, alwaysOn: true },
    ])
    setAccountSettings([
      { id: "low-balance", label: "Low balance warning", enabled: true, threshold: 100 },
      { id: "card-added", label: "New card added", enabled: true, alwaysOn: true },
      { id: "card-removed", label: "Card removed", enabled: true, alwaysOn: true },
    ])
    setSecuritySettings([
      { id: "new-login", label: "New login detected", enabled: true, alwaysOn: true },
      { id: "password-changed", label: "Password changed", enabled: true, alwaysOn: true },
      { id: "email-changed", label: "Email address updated", enabled: true, alwaysOn: true },
      { id: "profile-updated", label: "Profile information updated", enabled: true },
    ])
    setBudgetSettings([
      { id: "budget-threshold", label: "Budget threshold reached", enabled: true, threshold: 80 },
      { id: "goal-progress", label: "Savings goal progress", enabled: true },
      { id: "budget-exceeded", label: "Budget exceeded", enabled: true },
    ])
    setSystemSettings([
      { id: "app-updates", label: "App updates and new features", enabled: true },
      { id: "important-only", label: "Only important updates", enabled: true },
      { id: "export-reminders", label: "Data export reminders", enabled: true },
    ])

    toast.success('Settings reset to defaults')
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
      <SettingsLayout title="Settings" breadcrumb="Notifications">
        <div className="flex justify-center items-center min-h-[400px]">Loading settings...</div>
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
        {setting.alwaysOn && <p className="text-xs text-muted-foreground">Always enabled for security</p>}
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
    <SettingsLayout title="Settings" breadcrumb="Notifications">
      <div className="space-y-6">
        {/* Notification Channels */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <p className="text-sm text-muted-foreground">Manage how you receive notifications and updates.</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-lg border">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Bell className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Push Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive notifications on your device</p>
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
                  <p className="font-medium">Email Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive updates via email</p>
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
                  <p className="font-medium">SMS Notifications</p>
                  <p className="text-sm text-muted-foreground">Receive text messages for important alerts</p>
                </div>
              </div>
              <Switch checked={smsEnabled} onCheckedChange={setSmsEnabled} />
            </div>
          </CardContent>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Transaction Notifications */}
            <div>
              <h4 className="font-medium mb-2">Transaction Notifications</h4>
              <div className="divide-y">
                {transactionSettings.map((s) => renderSettingRow(s, transactionSettings, setTransactionSettings))}
              </div>
            </div>

            {/* Account Notifications */}
            <div>
              <h4 className="font-medium mb-2">Account Notifications</h4>
              <div className="divide-y">
                {accountSettings.map((s) => renderSettingRow(s, accountSettings, setAccountSettings))}
              </div>
            </div>

            {/* Security Notifications */}
            <div>
              <h4 className="font-medium mb-2">Security Notifications</h4>
              <div className="divide-y">
                {securitySettings.map((s) => renderSettingRow(s, securitySettings, setSecuritySettings))}
              </div>
            </div>

            {/* Budget & Goals */}
            <div>
              <h4 className="font-medium mb-2">Budget & Goals</h4>
              <div className="divide-y">
                {budgetSettings.map((s) => renderSettingRow(s, budgetSettings, setBudgetSettings))}
              </div>
            </div>

            {/* System & Updates */}
            <div>
              <h4 className="font-medium mb-2">System & Updates</h4>
              <div className="divide-y">
                {systemSettings.map((s) => renderSettingRow(s, systemSettings, setSystemSettings))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notification Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>Notification Schedule</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Quiet Hours */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable quiet hours</Label>
                  <p className="text-sm text-muted-foreground">Pause non-urgent notifications during these hours</p>
                </div>
                <Switch checked={quietHoursEnabled} onCheckedChange={setQuietHoursEnabled} />
              </div>

              {quietHoursEnabled && (
                <div className="pl-4 border-l-2 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="space-y-1">
                      <Label>Start time</Label>
                      <Input
                        type="time"
                        value={quietHoursStart}
                        onChange={(e) => setQuietHoursStart(e.target.value)}
                        className="w-32"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>End time</Label>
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
                    <Label>Apply to weekends only</Label>
                  </div>
                </div>
              )}
            </div>

            {/* Digest Settings */}
            <div className="space-y-4 pt-4 border-t">
              <Label>Digest Settings</Label>
              <p className="text-sm text-muted-foreground">Combine multiple notifications into one summary</p>
              <RadioGroup value={digestMode} onValueChange={(value: "daily" | "weekly" | "realtime") => setDigestMode(value)} className="space-y-2">
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="realtime" />
                  <span>Real-time notifications</span>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="daily" />
                  <div className="flex items-center gap-2 flex-1">
                    <span>Daily digest</span>
                    {digestMode === "daily" && (
                      <Select value={digestTime} onValueChange={setDigestTime}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="morning">Morning</SelectItem>
                          <SelectItem value="afternoon">Afternoon</SelectItem>
                          <SelectItem value="evening">Evening</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted">
                  <RadioGroupItem value="weekly" />
                  <div className="flex items-center gap-2 flex-1">
                    <span>Weekly digest</span>
                    {digestMode === "weekly" && (
                      <Select value={digestDay} onValueChange={setDigestDay}>
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="monday">Monday</SelectItem>
                          <SelectItem value="tuesday">Tuesday</SelectItem>
                          <SelectItem value="wednesday">Wednesday</SelectItem>
                          <SelectItem value="thursday">Thursday</SelectItem>
                          <SelectItem value="friday">Friday</SelectItem>
                          <SelectItem value="saturday">Saturday</SelectItem>
                          <SelectItem value="sunday">Sunday</SelectItem>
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
              Disable All Notifications
            </Button>
            <Button variant="outline" onClick={handleResetDefaults}>
              Reset to Defaults
            </Button>
          </div>
          <Button onClick={handleSave} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Preferences"}
          </Button>
        </div>
      </div>
    </SettingsLayout>
  )
}
