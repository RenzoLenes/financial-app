"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { Lock, Eye, EyeOff, Check, X, Info } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { toast } from "sonner"
import { changePassword } from "@/app/actions/password"
import { useTranslations } from "next-intl"

interface PasswordRequirement {
  labelKey: string
  test: (password: string) => boolean
}

function getPasswordStrength(password: string, requirements: PasswordRequirement[], t: any): { strength: number; label: string; color: string } {
  const passedRequirements = requirements.filter((req) => req.test(password)).length
  if (passedRequirements <= 2) return { strength: 33, label: t('passwordStrengthWeak'), color: "bg-destructive" }
  if (passedRequirements <= 4) return { strength: 66, label: t('passwordStrengthMedium'), color: "bg-warning" }
  return { strength: 100, label: t('passwordStrengthStrong'), color: "bg-success" }
}

export default function PasswordSettingsPage() {
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')

  const passwordRequirements: PasswordRequirement[] = [
    { labelKey: "atLeast8Characters", test: (p) => p.length >= 8 },
    { labelKey: "containsUppercase", test: (p) => /[A-Z]/.test(p) },
    { labelKey: "containsLowercase", test: (p) => /[a-z]/.test(p) },
    { labelKey: "containsNumber", test: (p) => /\d/.test(p) },
    { labelKey: "containsSpecial", test: (p) => /[!@#$%^&*]/.test(p) },
  ]

  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [requirePasswordForSensitive, setRequirePasswordForSensitive] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const passwordStrength = useMemo(() => getPasswordStrength(formData.newPassword, passwordRequirements, t), [formData.newPassword, t])

  const passwordsMatch = formData.newPassword === formData.confirmPassword && formData.confirmPassword !== ""

  const isFormValid = useMemo(() => {
    const allRequirementsMet = passwordRequirements.every((req) => req.test(formData.newPassword))
    return formData.currentPassword !== "" && allRequirementsMet && passwordsMatch
  }, [formData, passwordsMatch, passwordRequirements])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isFormValid) return

    setIsSubmitting(true)
    try {
      const result = await changePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
        confirmPassword: formData.confirmPassword,
      })

      if (result.success) {
        toast.success(result.message || t('passwordUpdated'))
        setFormData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        })
      } else {
        toast.error(result.error || t('failedToUpdatePassword'))
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error(t('failedToUpdatePassword'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <SettingsLayout title={t('title')} breadcrumb={t('password')}>
      <Card>
        <CardHeader>
          <CardTitle>{t('password')}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('updatePasswordSecure')}</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Current Password */}
            <div className="space-y-2">
              <Label htmlFor="currentPassword">{t('currentPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="currentPassword"
                  name="currentPassword"
                  type={showCurrentPassword ? "text" : "password"}
                  placeholder={t('enterCurrentPassword')}
                  value={formData.currentPassword}
                  onChange={handleInputChange}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-2">
              <Label htmlFor="newPassword">{t('newPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="newPassword"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  placeholder={t('enterNewPassword')}
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              {/* Password Strength Indicator */}
              {formData.newPassword && (
                <div className="space-y-2">
                  <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                      style={{ width: `${passwordStrength.strength}%` }}
                    />
                  </div>
                  <p
                    className={`text-sm font-medium ${
                      passwordStrength.label === t('passwordStrengthWeak')
                        ? "text-destructive"
                        : passwordStrength.label === t('passwordStrengthMedium')
                          ? "text-warning-foreground"
                          : "text-success"
                    }`}
                  >
                    {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            {/* Password Requirements */}
            <div className="rounded-lg bg-primary/5 p-4 border border-primary/20">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-primary mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-medium">{t('passwordRequirements')}</p>
                  <ul className="space-y-1">
                    {passwordRequirements.map((req, index) => {
                      const isMet = req.test(formData.newPassword)
                      return (
                        <li key={index} className="flex items-center gap-2 text-sm">
                          {isMet ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <X className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className={isMet ? "text-success" : "text-muted-foreground"}>{t(req.labelKey)}</span>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </div>
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">{t('confirmNewPassword')}</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t('reEnterNewPassword')}
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="pl-9 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {formData.confirmPassword && (
                  <div className="absolute right-10 top-1/2 -translate-y-1/2">
                    {passwordsMatch ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <X className="h-4 w-4 text-destructive" />
                    )}
                  </div>
                )}
              </div>
              {formData.confirmPassword && !passwordsMatch && (
                <p className="text-sm text-destructive">{t('passwordsDoNotMatchError')}</p>
              )}
            </div>

            {/* Additional Options */}
            <div className="flex items-start space-x-3">
              <Checkbox
                id="requirePassword"
                checked={requirePasswordForSensitive}
                onCheckedChange={(checked) => setRequirePasswordForSensitive(checked as boolean)}
              />
              <div className="space-y-1">
                <Label htmlFor="requirePassword" className="text-sm font-medium cursor-pointer">
                  {t('requirePasswordSensitive')}
                </Label>
                <p className="text-sm text-muted-foreground">{t('extraLayerSecurity')}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline">
                {tCommon('cancel')}
              </Button>
              <Button type="submit" disabled={!isFormValid || isSubmitting}>
                {isSubmitting ? t('updating') : t('updatePassword')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </SettingsLayout>
  )
}
