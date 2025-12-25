# Final Translation Guide - Remaining Pages

## ✅ COMPLETED (6 pages)
1. ✅ components/auth/login-form.tsx
2. ✅ components/auth/signup-form.tsx
3. ✅ app/[locale]/(main)/settings/page.tsx
4. ✅ app/[locale]/(main)/settings/password/page.tsx
5. ✅ app/[locale]/(main)/settings/exchange-rates/page.tsx

## 🔄 REMAINING (2 large pages)

### Currency Settings Page
**File**: `app/[locale]/(main)/settings/currency/page.tsx`

**Step 1: Add imports (line 13 after existing imports)**
```typescript
import { useTranslations } from "next-intl"
```

**Step 2: Add hooks (line 37 after `export default function CurrencySettingsPage() {`)**
```typescript
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')
```

**Step 3: Replace all hardcoded strings with t() calls**

**Loading & Error States:**
- Line 85: `'Failed to load settings'` → `t('failedToLoadSettings')`
- Line 180: `'Failed to save currency settings'` → `t('failedToUpdateCurrency')`
- Line 174: `'Currency settings updated successfully'` → `t('currencySettingsUpdated')` OR use `result.message`
- Line 188-189: `title="Settings" breadcrumb="Currency"` → `title={t('title')} breadcrumb={t('currency')}`
- Line 189: `"Loading settings..."` → `{t('loadingSettings')}`

**Main UI Elements:**
- Line 200: `"Currency"` → `{t('currency')}`
- Line 201: `"Manage currency preferences and display settings."` → `{t('manageCurrencyPreferences')}`
- Line 213: `"Current primary currency"` → `{t('currentPrimaryCurrency')}`
- Line 222: `"Search currencies..."` → `{t('searchCurrencies')}`

**Display Settings Section:**
- Line 256: `"Display Settings"` → `{t('displaySettings')}`
- Line 257: `"Configure how currency values are displayed."` → `{t('configureHowCurrency')}`
- Line 263: `"Preview"` → `{t('preview')}`
- Line 269: `"Currency Format"` → `{t('currencyFormat')}`
- Line 277: `Symbol before: ${...}` → `` `${t('symbolBefore')} ${selectedCurrencyData?.symbol} 1,234.56` ``
- Line 281: `Symbol after: ...` → `` `${t('symbolAfter')} 1,234.56 ${selectedCurrencyData?.symbol}` ``
- Line 285: `Code before: ...` → `` `${t('codeBefore')} ${selectedCurrencyData?.code} 1,234.56` ``
- Line 289: `Code after: ...` → `` `${t('codeAfter')} 1,234.56 ${selectedCurrencyData?.code}` ``

**Separators:**
- Line 297: `"Decimal Separator"` → `{t('decimalSeparator')}`
- Line 301: `"Period (.) - 1,234.56"` → `{t('periodDot')}`
- Line 305: `"Comma (,) - 1.234,56"` → `{t('commaDot')}`
- Line 311: `"Thousand Separator"` → `{t('thousandSeparator')}`
- Line 315: `"Comma (,) - 1,234.56"` → `{t('commaThousand')}`
- Line 319: `"Period (.) - 1.234,56"` → `{t('periodThousand')}`
- Line 323: `"Space - 1 234.56"` → `{t('spaceThousand')}`
- Line 327: `"None - 1234.56"` → `{t('noneThousand')}`
- Line 336: `"Decimal Places"` → `{t('decimalPlaces')}`

**Multi-Currency Section:**
- Line 354: `"Multi-Currency Support"` → `{t('multiCurrencySupport')}`
- Line 356: `"Track accounts in different currencies."` → `{t('trackAccountsDifferent')}`
- Line 361: `"Enable multi-currency accounts"` → `{t('enableMultiCurrency')}`
- Line 362: `"Track accounts in different currencies"` → `{t('trackAccountsDifferent')}`
- Line 369: `"Secondary Currencies"` → `{t('secondaryCurrencies')}`
- Line 388: `"+ Add Currency"` → `{t('addCurrency')}`

**Exchange Rate Settings:**
- Line 408: `"Exchange Rate Settings"` → `{t('exchangeRateSettings')}`
- Line 413: `"Automatically update exchange rates"` → `{t('automaticallyUpdateRates')}`
- Line 414: `"Keep rates current with market values"` → `{t('keepRatesCurrent')}`
- Line 422: `"Update Frequency"` → `{t('updateFrequency')}`
- Line 428: `"Real-time"` → `{t('realtime')}`
- Line 429: `"Daily"` → `{t('daily')}`
- Line 430: `"Weekly"` → `{t('weekly')}`
- Line 431: `"Manual"` → `{t('manual')}`
- Line 438: `"Update Now"` → `{t('updateNow')}`
- Line 449: `"Exchange rates are provided for reference only and may differ from actual market rates."` → `{t('exchangeRatesReference')}`

**Buttons:**
- Line 455: `"Cancel"` → `{tCommon('cancel')}`
- Line 457: `"Saving..."` → `{tCommon('saving')}`
- Line 457: `"Save Changes"` → `{t('saveChanges')}`

---

### Notifications Settings Page
**File**: `app/[locale]/(main)/settings/notifications/page.tsx`

**Step 1: Add import (line 13)**
```typescript
import { useTranslations } from "next-intl"
```

**Step 2: Add hooks (line 26 after `export default function NotificationsSettingsPage() {`)**
```typescript
  const t = useTranslations('settings')
  const tCommon = useTranslations('common')
```

**Step 3: Replace all notification setting labels**

The notification settings are hardcoded objects. You need to change the `label` field to `labelKey` and use t() to translate them.

**For transactionSettings (lines 46-50), change to:**
```typescript
  const [transactionSettings, setTransactionSettings] = useState<NotificationSetting[]>([
    { id: "new-income", label: t('newIncomeReceived'), enabled: true, threshold: 0 },
    { id: "new-expense", label: t('newExpenseRecorded'), enabled: true, threshold: 0 },
    { id: "large-expense", label: t('largeExpenseAlert'), enabled: true, threshold: 1000, alwaysOn: true },
  ])
```

**For accountSettings (lines 54-57):**
```typescript
  const [accountSettings, setAccountSettings] = useState<NotificationSetting[]>([
    { id: "low-balance", label: t('lowBalanceWarning'), enabled: true, threshold: 100 },
    { id: "card-added", label: t('newCardAdded'), enabled: true, alwaysOn: true },
    { id: "card-removed", label: t('cardRemoved'), enabled: true, alwaysOn: true },
  ])
```

**For securitySettings (lines 60-65):**
```typescript
  const [securitySettings, setSecuritySettings] = useState<NotificationSetting[]>([
    { id: "new-login", label: t('newLoginDetected'), enabled: true, alwaysOn: true },
    { id: "password-changed", label: t('passwordChanged'), enabled: true, alwaysOn: true },
    { id: "email-changed", label: t('emailAddressUpdated'), enabled: true, alwaysOn: true },
    { id: "profile-updated", label: t('profileInformationUpdated'), enabled: true },
  ])
```

**For budgetSettings (lines 68-72):**
```typescript
  const [budgetSettings, setBudgetSettings] = useState<NotificationSetting[]>([
    { id: "budget-threshold", label: t('budgetThresholdReached'), enabled: true, threshold: 80 },
    { id: "goal-progress", label: t('savingsGoalProgress'), enabled: true },
    { id: "budget-exceeded", label: t('budgetExceeded'), enabled: true },
  ])
```

**For systemSettings (lines 75-79):**
```typescript
  const [systemSettings, setSystemSettings] = useState<NotificationSetting[]>([
    { id: "app-updates", label: t('appUpdatesFeatures'), enabled: true },
    { id: "important-only", label: t('onlyImportantUpdates'), enabled: true },
    { id: "export-reminders", label: t('dataExportReminders'), enabled: true },
  ])
```

**IMPORTANT**: Since these are in state initialization, and t() needs to be called inside the component, you'll need to either:
1. Move these to useMemo with t as dependency, OR
2. Initialize with empty arrays and set them in useEffect

**Step 4: Replace UI strings**

**Loading/Error:**
- Line 120: `'Failed to load settings'` → `t('failedToLoadSettings')`
- Line 152: `'Settings updated successfully'` → Use result.message or `t('settingsUpdatedSuccessfully')`
- Line 156: `'Failed to save settings'` → `t('failedToUpdateSettings')`
- Line 166: `'All notifications disabled'` → `t('allNotificationsDisabled')`
- Line 207: `'Settings reset to defaults'` → `t('settingsResetDefaults')`
- Line 229-230: Title/breadcrumb `"Settings"` `"Notifications"` → `{t('title')}` `{t('notifications')}`
- Line 230: `"Loading settings..."` → `{t('loadingSettings')}`

**Main UI:**
- Line 291: `"Notifications"` → `{t('notifications')}`
- Line 292: `"Manage how you receive notifications and updates."` → `{t('manageNotifications')}`
- Line 301: `"Push Notifications"` → `{t('pushNotifications')}`
- Line 302: `"Receive notifications on your device"` → `{t('receiveNotificationsDevice')}`
- Line 314: `"Email Notifications"` → `{t('emailNotifications')}`
- Line 315: `"Receive updates via email"` → `{t('receiveUpdatesEmail')}`
- Line 327: `"SMS Notifications"` → `{t('smsNotifications')}`
- Line 328: `"Receive text messages for important alerts"` → `{t('receiveTextMessages')}`

**Sections:**
- Line 339: `"Notification Preferences"` → `{t('notificationPreferences')}`
- Line 344: `"Transaction Notifications"` → `{t('transactionNotifications')}`
- Line 352: `"Account Notifications"` → `{t('accountNotifications')}`
- Line 360: `"Security Notifications"` → `{t('securityNotifications')}`
- Line 243: `"Always enabled for security"` → `{t('alwaysEnabledSecurity')}`
- Line 368: `"Budget & Goals"` → `{t('budgetGoals')}`
- Line 376: `"System & Updates"` → `{t('systemUpdates')}`

**Schedule:**
- Line 387: `"Notification Schedule"` → `{t('notificationSchedule')}`
- Line 394: `"Enable quiet hours"` → `{t('enableQuietHours')}`
- Line 395: `"Pause non-urgent notifications during these hours"` → `{t('pauseNonUrgent')}`
- Line 404: `"Start time"` → `{t('startTime')}`
- Line 413: `"End time"` → `{t('endTime')}`
- Line 424: `"Apply to weekends only"` → `{t('applyWeekendsOnly')}`

**Digest:**
- Line 433: `"Digest Settings"` → `{t('digestSettings')}`
- Line 434: `"Combine multiple notifications into one summary"` → `{t('combineNotifications')}`
- Line 437: `"Real-time notifications"` → `{t('realtimeNotifications')}`
- Line 440: `"Daily digest"` → `{t('dailyDigest')}`
- Line 449: `"Morning"` → `{t('morning')}`
- Line 450: `"Afternoon"` → `{t('afternoon')}`
- Line 451: `"Evening"` → `{t('evening')}`
- Line 458: `"Weekly digest"` → `{t('weeklyDigest')}`
- Line 467-473: Days → `{t('monday')}`, `{t('tuesday')}`, etc.

**Buttons:**
- Line 491: `"Disable All Notifications"` → `{t('disableAllNotifications')}`
- Line 494: `"Reset to Defaults"` → `{t('resetToDefaults')}`
- Line 499: `"Saving..."` → `{tCommon('saving')}`
- Line 499: `"Save Preferences"` → `{t('savePreferences')}`

## All Translation Keys Are Ready!

Both `messages/en.json` and `messages/es.json` have ALL the keys you need under the "settings" and "common" namespaces. Just replace the hardcoded strings with the appropriate t() or tCommon() calls as shown above.

## Pattern Summary
```typescript
// Import
import { useTranslations } from 'next-intl'

// Hooks
const t = useTranslations('settings')
const tCommon = useTranslations('common')

// Usage Examples
<Title>{t('title')}</Title>
<Button>{tCommon('save')}</Button>
toast.success(t('successKey'))
{t('keyWithParam', { param: value })}
```
