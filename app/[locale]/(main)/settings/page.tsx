"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { User, Upload } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { SettingsLayout } from "@/components/settings/settings-layout"
import { useUserStore } from "@/lib/stores/use-user-store"
import { updateProfile, updateAvatar, removeAvatar } from "@/app/actions/user"
import { toast } from "sonner"
import { useTranslations } from "next-intl"

export default function SettingsPage() {
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')
  const { user, setUser } = useUserStore()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
  })

  // Fetch user on mount
  useEffect(() => {
    async function fetchUser() {
      setLoading(true)
      try {
        const response = await fetch('/api/user')
        const userData = await response.json()

        if (userData && !userData.error) {
          setUser(userData)
          setFormData({
            name: userData.name || '',
            email: userData.email || '',
            phone: userData.phone || '',
            bio: userData.bio || '',
          })
        }
      } catch (error) {
        console.error('Error fetching user:', error)
        toast.error(t('failedToLoadProfile'))
      } finally {
        setLoading(false)
      }
    }
    fetchUser()
  }, [setUser, t])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload/avatar', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()
      if (response.ok) {
        const avatarResult = await updateAvatar(result.url)
        if (avatarResult.success) {
          toast.success(t('avatarUpdatedSuccessfully'))
          // Update store
          if (user) {
            setUser({ ...user, avatar_url: result.url })
          }
        } else {
          toast.error(avatarResult.error || t('failedToUpdateAvatar'))
        }
      } else {
        toast.error(result.error || t('failedToUploadAvatar'))
      }
    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error(t('failedToUploadAvatar'))
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveAvatar = async () => {
    setUploading(true)
    try {
      const result = await removeAvatar()
      if (result.success) {
        toast.success(t('avatarRemovedSuccessfully'))
        if (user) {
          setUser({ ...user, avatar_url: '' })
        }
      } else {
        toast.error(result.error || t('failedToRemoveAvatar'))
      }
    } catch (error) {
      console.error('Error removing avatar:', error)
      toast.error(t('failedToRemoveAvatar'))
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const result = await updateProfile({
        name: formData.name,
        phone: formData.phone,
        bio: formData.bio,
      })

      if (result.success) {
        toast.success(result.message)
        // Update store
        if (user) {
          setUser({
            ...user,
            name: formData.name,
            phone: formData.phone,
            bio: formData.bio,
          })
        }
      } else {
        toast.error(result.error || t('failedToUpdateProfile'))
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      toast.error(t('failedToUpdateProfile'))
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <SettingsLayout title={t('title')} breadcrumb={t('myAccount')}>
        <div className="flex justify-center items-center min-h-[400px]">{t('loadingProfile')}</div>
      </SettingsLayout>
    )
  }

  return (
    <SettingsLayout title={t('title')} breadcrumb={t('myAccount')}>
      <Card>
        <CardHeader>
          <CardTitle>{t('personalInformation')}</CardTitle>
          <p className="text-sm text-muted-foreground">{t('updatePersonalDetails')}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Profile Picture */}
          <div className="flex items-center gap-6">
            <Avatar className="h-20 w-20">
              {user?.avatar_url && <AvatarImage src={user.avatar_url} />}
              <AvatarFallback className="text-2xl">{formData.name?.charAt(0) || 'U'}</AvatarFallback>
            </Avatar>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">{t('pngJpgWebp')}</p>
              <div className="flex gap-2">
                <input
                  type="file"
                  id="avatar-upload"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
                <Button
                  size="sm"
                  className="gap-2"
                  onClick={() => document.getElementById('avatar-upload')?.click()}
                  disabled={uploading}
                >
                  <Upload className="h-4 w-4" />
                  {uploading ? t('uploading') : t('uploadNew')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveAvatar}
                  disabled={uploading || !user?.avatar_url}
                >
                  {t('remove')}
                </Button>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">{t('fullName')}</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="name" name="name" value={formData.name} onChange={handleInputChange} className="pl-9" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">{t('emailAddress')}</Label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">{t('phoneNumber')}</Label>
              <div className="relative">
                <svg
                  className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                <Input id="phone" name="phone" value={formData.phone} onChange={handleInputChange} className="pl-9" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">{t('shortBio')}</Label>
              <Textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                rows={4}
                maxLength={200}
                className="resize-none"
              />
              <p className="text-xs text-muted-foreground text-right">{t('charactersCount', { count: formData.bio.length })}</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button variant="outline" disabled={saving}>{tCommon('cancel')}</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? tCommon('saving') : t('saveChanges')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </SettingsLayout>
  )
}
