# 📋 Plan de Funcionalidades Pendientes - Wealth Wave

> Última actualización: Diciembre 2024

---

## 🔴 **CRÍTICO** (Bloqueante/Urgente)

### 1. **Página de Notificaciones - ROTA**
- **Estado**: Código incompleto que causará errores
- **Archivo**: `app/(main)/settings/notifications/page.tsx`
- **Problema**: Referencias a variables no definidas (`transactionSettings`, `accountSettings`, etc.)
- **Impacto**: La página no funciona, genera errores en runtime
- **Prioridad**: CRÍTICA
- **Tiempo estimado**: 2-3 horas

---

## 🟠 **ALTA PRIORIDAD** (Funcionalidades Core)

### 2. **Operaciones CRUD de Transacciones** ✅
- **Estado**: Completo
- ✅ Crear - **Implementado**
- ✅ Editar - **Implementado**
- ✅ Eliminar - **Implementado**

**Implementado**:
- ✅ Modal de edición de transacción
- ✅ API endpoint `PUT /api/transactions/:id`
- ✅ API endpoint `DELETE /api/transactions/:id`
- ✅ Diálogo de confirmación de eliminación
- ✅ Actualización de balance de tarjeta al editar/eliminar
- ✅ Validaciones de negocio

**Prioridad**: ALTA - COMPLETADO
**Tiempo estimado**: 1 semana

---

### 3. **Operaciones CRUD de Tarjetas** ✅
- **Estado**: Completo
- ✅ Crear - **Implementado**
- ✅ Editar - **Implementado**
- ✅ Eliminar - **Implementado**

**Implementado**:
- ✅ Modal de edición de tarjeta
- ✅ API endpoint `PUT /api/cards/:id`
- ✅ API endpoint `DELETE /api/cards/:id`
- ✅ Manejo de transacciones asociadas al eliminar tarjeta
- ✅ Validaciones (no permitir eliminar si tiene transacciones)
- ✅ Confirmación de eliminación

**Prioridad**: ALTA - COMPLETADO
**Tiempo estimado**: 1 semana

---

### 4. **Recuperación de Contraseña**
- **Estado**: NO implementado
- **Impacto**: Los usuarios no pueden recuperar acceso si olvidan contraseña

**Falta implementar**:
- Página "Olvidé mi contraseña" (`/forgot-password`)
- Página de reset con token (`/reset-password?token=...`)
- Server Action para solicitar reset
- Server Action para verificar token y cambiar contraseña
- Envío de email con link de reset (usando Resend o similar)
- Template de email
- Expiración de tokens (24 horas)

**Prioridad**: ALTA
**Tiempo estimado**: 3-4 días

---

### 5. **Exportación Avanzada de Datos**
- **Estado**: Parcial (solo CSV básico)
- ✅ CSV básico - **Implementado**
- ❌ PDF - **NO implementado**
- ❌ Excel - **NO implementado**

**Falta implementar**:
- Exportación de reportes a PDF con gráficos
- Exportación a Excel (.xlsx)
- Estados de cuenta mensuales en PDF
- Personalización de columnas a exportar
- Exportación de reportes por rango de fechas

**Prioridad**: ALTA
**Tiempo estimado**: 1 semana

---

### 6. **Sistema de Notificaciones Real**
- **Estado**: Solo UI, sin backend funcional
- **Impacto**: Los usuarios no reciben ninguna notificación real

**Ver casos de uso detallados en la sección de Notificaciones más abajo** ⬇️

**Falta implementar**:
- Backend de envío de emails (integración con Resend/SendGrid)
- Templates de emails para cada tipo de notificación
- Sistema de cola de notificaciones
- Configuración funcional en base de datos
- Lógica de triggers para cada evento
- Notificaciones push (opcional - fase 2)
- Integración SMS (opcional - fase 3)

**Prioridad**: ALTA
**Tiempo estimado**: 2 semanas

---

## 🟡 **MEDIA PRIORIDAD** (Funcionalidades Importantes)

### 7. **Gestión de Categorías**
- **Estado**: Categorías fijas hardcodeadas
- **Limitación actual**: Los usuarios no pueden personalizar categorías

**Falta implementar**:
- Modelo `Category` en Prisma
- CRUD de categorías personalizadas
- Selección de iconos (usando Lucide icons)
- Subcategorías (opcional)
- Categorías por defecto + personalizadas
- Migración de transacciones existentes

**Archivos afectados**:
- `components/finance/add-transaction-modal.tsx` (línea 25-34)
- Crear: `app/(main)/settings/categories/page.tsx`
- Crear: `app/api/categories/route.ts`

**Prioridad**: MEDIA
**Tiempo estimado**: 4-5 días

---

### 8. **Reportes Avanzados**
- **Estado**: Básico implementado
- **Limitación actual**: Reportes son básicos, falta análisis profundo

**Falta implementar**:
- Filtros por rango de fechas personalizado (date picker)
- Comparación mes a mes / año a año
- Análisis de tendencias con predicciones
- Gráficos de torta por categoría
- Reporte año-a-la-fecha (YTD)
- Exportar gráficos como imagen
- Insights automáticos ("Gastaste 30% más este mes en Shopping")

**Archivos afectados**:
- `app/(main)/reports/page.tsx`
- `lib/services/dashboard.service.ts`

**Prioridad**: MEDIA
**Tiempo estimado**: 1 semana

---

### 9. **Importación de Datos**
- **Estado**: NO implementado
- **Beneficio**: Permite a usuarios migrar desde otras apps

**Falta implementar**:
- Página de importación (`/settings/import`)
- Parser de CSV con validación
- Mapeo de columnas (CSV columns → Transaction fields)
- Preview antes de importar
- Validación de datos (fechas, montos, categorías)
- Manejo de errores y duplicados
- Importación desde extractos bancarios (formato común)

**Prioridad**: MEDIA
**Tiempo estimado**: 1 semana

---

### 10. **Gestión de Sesiones**
- **Estado**: Básico implementado (Supabase maneja sesiones)
- **Limitación actual**: Los usuarios no pueden ver/controlar sus sesiones

**Falta implementar**:
- Página "Dispositivos activos" (`/settings/sessions`)
- Lista de sesiones activas (device, browser, location, last active)
- Botón "Cerrar sesión en todos los dispositivos"
- Timeout de sesión por inactividad (configurable)
- Historial de inicios de sesión (últimos 30 días)
- Alertas de sesión sospechosa

**Prioridad**: MEDIA
**Tiempo estimado**: 3-4 días

---

## 🟢 **BAJA PRIORIDAD** (Nice-to-Have)

### 11. **Internacionalización (i18n)**
- **Estado**: UI de selección existe, sin implementación real
- **Archivo**: `app/(main)/settings/language/page.tsx`
- **Limitación actual**: Todo está en inglés hardcodeado

**Falta implementar**:
- Integración con `next-intl` o `next-i18next`
- Archivos de traducción (JSON) para cada idioma
- Traducción de todo el contenido UI
- Formatos de fecha/hora por idioma
- Formatos de moneda por locale
- RTL support (opcional para árabe/hebreo)

**Idiomas sugeridos**:
1. Español (es)
2. Inglés (en) - actual
3. Portugués (pt)
4. Francés (fr)

**Prioridad**: BAJA
**Tiempo estimado**: 2 semanas

---

### 12. **Privacidad y GDPR**
- **Estado**: NO implementado
- **Requerimiento legal**: Necesario para Europa

**Falta implementar**:
- Página "Descargar mis datos" (`/settings/privacy`)
- Exportar todos los datos del usuario (JSON completo)
- Página "Eliminar mi cuenta" con confirmación
- Limpieza completa de datos al eliminar cuenta
- Política de privacidad
- Términos y condiciones
- Cookie consent banner
- Configuración de retención de datos

**Prioridad**: BAJA (a menos que tengas usuarios en Europa)
**Tiempo estimado**: 1 semana

---

### 13. **Mejoras de Rendimiento**

**Optimizaciones pendientes**:
- Implementar paginación real en lugar de `limit` fijo
- Caché de queries frecuentes (React Query o SWR)
- Lazy loading de imágenes y componentes pesados
- Infinite scroll en listas largas
- Debouncing en búsquedas y filtros
- Optimización de queries de Prisma (select solo campos necesarios)
- Compresión de imágenes subidas
- Service Worker para cache de assets

**Prioridad**: BAJA (optimizar cuando sea necesario)
**Tiempo estimado**: 1 semana

---

### 14. **Características de Seguridad Adicionales**

**Mejoras de seguridad pendientes**:
- Rate limiting en API routes (usando `@upstash/ratelimit`)
- Bloqueo de cuenta tras 5 fallos de login
- Detección de actividad sospechosa (login desde país diferente)
- Logs de auditoría de acciones críticas
- CSRF protection (Next.js ya lo maneja parcialmente)
- Content Security Policy headers
- Sanitización adicional de inputs
- Validación de archivos subidos (tipo, tamaño)

**Prioridad**: BAJA (implementar según necesidad)
**Tiempo estimado**: 1 semana

---

---

# 🔔 **CASOS DE USO PARA NOTIFICACIONES**

## **1. Notificaciones de Transacciones**

### **Caso 1.1: Nueva Transacción de Ingreso**
- **Trigger**: Cuando se crea una transacción de tipo "income"
- **Mensaje Email**:
  ```
  Subject: 💰 New Income Received - S/ 1,500

  Hi [User Name],

  You've received a new income of S/ 1,500 on your card ending in 1234.

  Date: Dec 11, 2024 - 10:30 AM
  Category: Income
  Card: Visa ****1234

  Current Balance: S/ 5,750

  View Details: [Link to Dashboard]
  ```
- **Canales**: Email, Push (opcional)
- **Configuración del usuario**:
  - ✅ Activar/desactivar
  - ✅ Umbral mínimo (ej: solo notificar si > S/ 500)
  - ✅ Solo días laborables / Todos los días

---

### **Caso 1.2: Nueva Transacción de Gasto**
- **Trigger**: Cuando se crea una transacción de tipo "expense"
- **Mensaje Email**:
  ```
  Subject: 💳 Expense Recorded - S/ 250

  Hi [User Name],

  A new expense of S/ 250 has been recorded on your card ending in 5678.

  Date: Dec 11, 2024 - 2:45 PM
  Category: Food & Dining
  Card: Mastercard ****5678
  Description: Lunch at Restaurant XYZ

  Remaining Balance: S/ 3,200

  View Details: [Link to Transaction]
  ```
- **Canales**: Email, Push
- **Configuración del usuario**:
  - ✅ Activar/desactivar
  - ✅ Umbral mínimo (ej: solo si > S/ 100)
  - ✅ Filtrar por categorías específicas

---

### **Caso 1.3: Gasto Grande (Alerta de Monto Alto)**
- **Trigger**: Transacción supera el umbral definido por el usuario
- **Mensaje Email**:
  ```
  Subject: ⚠️ Large Expense Alert - S/ 2,500

  ATTENTION [User Name],

  A large expense of S/ 2,500 has been recorded on your card.

  Date: Dec 11, 2024 - 6:00 PM
  Category: Shopping
  Card: Visa ****1234

  This exceeds your configured threshold of S/ 1,000.

  If you didn't make this transaction, please contact support immediately.

  Review Transaction: [Link]
  ```
- **Canales**: Email inmediato (alta prioridad)
- **Configuración del usuario**:
  - ✅ Definir umbral (ej: > S/ 1,000)
  - ⚠️ Siempre activo (no se puede desactivar por seguridad)

---

## **2. Notificaciones de Cuenta**

### **Caso 2.1: Saldo Bajo**
- **Trigger**: El balance de una tarjeta cae por debajo del umbral configurado
- **Mensaje Email**:
  ```
  Subject: ⚠️ Low Balance Alert - Card ****1234

  Hi [User Name],

  Your card ending in 1234 has a low balance.

  Current Balance: S/ 50
  Threshold: S/ 100

  Consider topping up your card to avoid declined transactions.

  Add Funds: [Link to Dashboard]
  ```
- **Canales**: Email, Push
- **Configuración del usuario**:
  - ✅ Definir umbral por tarjeta (ej: < S/ 100)
  - ✅ Activar/desactivar por tarjeta individual

---

### **Caso 2.2: Nueva Tarjeta Agregada**
- **Trigger**: Cuando el usuario agrega una nueva tarjeta
- **Mensaje Email**:
  ```
  Subject: ✅ New Card Added to Your Account

  Hi [User Name],

  A new card has been added to your Wealth Wave account.

  Card Type: Visa
  Last 4 Digits: 9012
  Added On: Dec 11, 2024 - 3:15 PM

  If you didn't add this card, please secure your account immediately.

  Manage Cards: [Link to Cards Page]
  ```
- **Canales**: Email
- **Configuración del usuario**:
  - ⚠️ Siempre activo (no se puede desactivar por seguridad)

---

### **Caso 2.3: Tarjeta Eliminada**
- **Trigger**: Cuando se elimina una tarjeta
- **Mensaje Email**:
  ```
  Subject: 🗑️ Card Removed from Your Account

  Hi [User Name],

  A card has been removed from your Wealth Wave account.

  Card Type: Mastercard
  Last 4 Digits: 3456
  Removed On: Dec 11, 2024 - 4:30 PM

  If you didn't remove this card, please contact support immediately.

  View Cards: [Link to Cards Page]
  ```
- **Canales**: Email
- **Configuración del usuario**:
  - ⚠️ Siempre activo (no se puede desactivar por seguridad)

---

## **3. Notificaciones de Seguridad**

### **Caso 3.1: Nuevo Inicio de Sesión**
- **Trigger**: Login desde nuevo dispositivo o ubicación inusual
- **Mensaje Email**:
  ```
  Subject: 🔐 New Login Detected

  Hi [User Name],

  We detected a new login to your account.

  Device: Chrome on Windows 11
  Location: Lima, Peru
  IP Address: 190.xxx.xxx.xxx
  Time: Dec 11, 2024 - 8:00 PM

  If this was you, you can safely ignore this email.

  If you didn't log in, secure your account immediately:
  - Change your password
  - Review your account activity
  - Contact support

  Secure Account: [Link to Settings]
  ```
- **Canales**: Email inmediato
- **Configuración del usuario**:
  - ⚠️ Siempre activo (no se puede desactivar)

---

### **Caso 3.2: Cambio de Contraseña**
- **Trigger**: Cuando el usuario cambia su contraseña
- **Mensaje Email**:
  ```
  Subject: 🔑 Password Changed Successfully

  Hi [User Name],

  Your password was changed successfully.

  Changed On: Dec 11, 2024 - 9:15 PM
  Device: Chrome on Windows 11

  If you didn't make this change, your account may be compromised.
  Please contact support immediately at support@wealthwave.com

  Reset Password: [Link to Password Reset]
  ```
- **Canales**: Email inmediato
- **Configuración del usuario**:
  - ⚠️ Siempre activo (no se puede desactivar)

---

### **Caso 3.3: Cambio de Email**
- **Trigger**: Cuando el usuario cambia su email
- **Mensaje Email** (enviado al email VIEJO y NUEVO):
  ```
  Subject: 📧 Email Address Updated

  Hi [User Name],

  Your email address was updated.

  Old Email: old****@gmail.com
  New Email: new****@gmail.com
  Changed On: Dec 11, 2024 - 10:00 PM

  If you didn't make this change, contact support immediately.

  Contact Support: support@wealthwave.com
  ```
- **Canales**: Email al viejo Y al nuevo email
- **Configuración del usuario**:
  - ⚠️ Siempre activo (no se puede desactivar)

---

### **Caso 3.4: Actualización de Perfil**
- **Trigger**: Cambios en nombre, teléfono, o foto de perfil
- **Mensaje Email**:
  ```
  Subject: 👤 Profile Updated

  Hi [User Name],

  Your profile information was updated successfully.

  Updated: Name, Phone Number
  Updated On: Dec 11, 2024 - 7:30 PM

  Review Profile: [Link to Profile Settings]
  ```
- **Canales**: Email
- **Configuración del usuario**:
  - ✅ Activar/desactivar

---

## **4. Notificaciones de Reportes (Digest)**

### **Caso 4.1: Resumen Semanal**
- **Trigger**: Cada lunes a las 9:00 AM (configurable)
- **Mensaje Email**:
  ```
  Subject: 📊 Your Weekly Financial Summary

  Hi [User Name],

  Here's your financial summary for the week of Dec 4-10, 2024:

  💰 Total Income: S/ 5,000
  💳 Total Expenses: S/ 3,200
  🏦 Net Savings: S/ 1,800

  Top Spending Categories:
  1. Food & Dining: S/ 1,200 (37%)
  2. Transportation: S/ 800 (25%)
  3. Shopping: S/ 600 (19%)

  💡 Insight: You spent 15% less this week compared to last week!

  View Full Report: [Link to Reports]
  ```
- **Canales**: Email
- **Configuración del usuario**:
  - ✅ Activar/desactivar
  - ✅ Elegir día de la semana (Lunes, Martes, etc.)
  - ✅ Elegir hora de envío (9:00 AM, 10:00 AM, etc.)

---

### **Caso 4.2: Resumen Mensual**
- **Trigger**: Primer día del mes a las 10:00 AM (configurable)
- **Mensaje Email**:
  ```
  Subject: 📈 Your Monthly Financial Report - November 2024

  Hi [User Name],

  Here's your complete financial summary for November 2024:

  💰 Total Income: S/ 20,000
  💳 Total Expenses: S/ 15,000
  🏦 Net Savings: S/ 5,000 (25% savings rate)

  Top Spending Categories:
  1. Food & Dining: S/ 4,500 (30%)
  2. Transportation: S/ 3,000 (20%)
  3. Shopping: S/ 2,500 (17%)
  4. Utilities: S/ 2,000 (13%)
  5. Entertainment: S/ 1,500 (10%)

  📊 Trends:
  - Income increased by 10% vs October
  - Expenses decreased by 5% vs October
  - Savings rate improved by 3%

  💡 Insights:
  - You're on track to save S/ 60,000 this year!
  - Consider reducing Food & Dining expenses by 10% next month

  [Attached: Monthly_Report_November_2024.pdf]

  View Full Report: [Link to Reports]
  ```
- **Canales**: Email con PDF adjunto opcional
- **Configuración del usuario**:
  - ✅ Activar/desactivar
  - ✅ Incluir PDF adjunto
  - ✅ Elegir hora de envío

---

## **5. Notificaciones del Sistema**

### **Caso 5.1: Actualizaciones de la Aplicación**
- **Trigger**: Cuando hay nuevas features importantes o mantenimiento programado
- **Mensaje Email**:
  ```
  Subject: 🎉 New Features Available in Wealth Wave!

  Hi [User Name],

  We've just released exciting new features:

  ✨ What's New:
  - Custom Categories: Create your own expense categories
  - Advanced Filters: Filter transactions by date range
  - PDF Export: Export reports as PDF with charts

  🔧 Improvements:
  - Faster dashboard loading
  - Better mobile experience
  - Bug fixes and performance improvements

  Try Them Now: [Link to Dashboard]

  Have feedback? Reply to this email!
  ```
- **Canales**: Email, In-app notification
- **Configuración del usuario**:
  - ✅ Activar/desactivar
  - ✅ Solo actualizaciones importantes (no minor fixes)

---

### **Caso 5.2: Recordatorio de Exportación**
- **Trigger**: Si el usuario no ha exportado datos en 3 meses
- **Mensaje In-app**:
  ```
  💾 Reminder: It's been 3 months since your last data export.

  We recommend backing up your financial data regularly.

  [Export Now]  [Remind me later]
  ```
- **Canales**: In-app notification (banner)
- **Configuración del usuario**:
  - ✅ Activar/desactivar

---

---

# ⚙️ **CONFIGURACIÓN DE NOTIFICACIONES - ESTRUCTURA DE DATOS**

## **Schema de Configuración (Base de Datos)**

```typescript
// Modelo Prisma sugerido
model NotificationSettings {
  id     String @id @default(uuid())
  userId String @unique
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Transacciones
  notifyNewIncome          Boolean @default(true)
  notifyNewIncomeMin       Float   @default(0)
  notifyIncomeWeekdaysOnly Boolean @default(false)

  notifyNewExpense         Boolean @default(true)
  notifyNewExpenseMin      Float   @default(0)
  notifyExpenseCategories  String[] // Lista de categorías

  notifyLargeExpense       Boolean @default(true) // Siempre true
  largeExpenseThreshold    Float   @default(1000)

  // Cuenta
  notifyLowBalance         Boolean @default(true)
  lowBalanceThresholds     Json    // { cardId: threshold }
  notifyCardAdded          Boolean @default(true) // Siempre true
  notifyCardRemoved        Boolean @default(true) // Siempre true

  // Seguridad (todos siempre true)
  notifyNewLogin           Boolean @default(true)
  notifyPasswordChange     Boolean @default(true)
  notifyEmailChange        Boolean @default(true)
  notifyProfileUpdate      Boolean @default(true)

  // Resúmenes
  weeklyDigestEnabled      Boolean   @default(false)
  weeklyDigestDay          String    @default("monday") // monday, tuesday, etc.
  weeklyDigestTime         String    @default("09:00")

  monthlyDigestEnabled     Boolean   @default(true)
  monthlyDigestDay         Int       @default(1) // Día del mes
  monthlyDigestTime        String    @default("10:00")
  monthlyDigestIncludePDF  Boolean   @default(false)

  // Sistema
  notifyAppUpdates         Boolean @default(true)
  notifyOnlyImportant      Boolean @default(true)
  notifyExportReminders    Boolean @default(true)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## **UI de Configuración (Página de Settings)**

```typescript
// Estructura de la página de configuración
interface NotificationSettingsUI {
  // Sección 1: Transacciones
  transactions: {
    newIncome: {
      enabled: boolean
      minAmount: number
      weekdaysOnly: boolean
    }
    newExpense: {
      enabled: boolean
      minAmount: number
      categories: string[] // Multiselect
    }
    largeExpense: {
      enabled: boolean  // Disabled input (siempre true)
      threshold: number
    }
  }

  // Sección 2: Cuenta
  account: {
    lowBalance: {
      enabled: boolean
      thresholds: Array<{
        cardId: string
        cardName: string
        threshold: number
      }>
    }
    cardAdded: {
      enabled: boolean  // Disabled (siempre true)
    }
    cardRemoved: {
      enabled: boolean  // Disabled (siempre true)
    }
  }

  // Sección 3: Seguridad (todos disabled, siempre true)
  security: {
    newLogin: { enabled: boolean }
    passwordChange: { enabled: boolean }
    emailChange: { enabled: boolean }
    profileUpdate: { enabled: boolean }
  }

  // Sección 4: Resúmenes
  digests: {
    weekly: {
      enabled: boolean
      day: 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday'
      time: string  // HH:MM format
    }
    monthly: {
      enabled: boolean
      dayOfMonth: number  // 1-28
      time: string
      includePDF: boolean
    }
  }

  // Sección 5: Sistema
  system: {
    updates: {
      enabled: boolean
      onlyImportant: boolean
    }
    reminders: {
      enabled: boolean
    }
  }
}
```

---

---

# 🎯 **PLAN DE IMPLEMENTACIÓN POR SPRINTS**

## **Sprint 1 - Crítico + CRUD (2 semanas)**

### Semana 1
- [x] **Día 1-2**: Arreglar página de Notificaciones
  - ✅ Crear state management correcto
  - ✅ Implementar todas las funciones faltantes
  - ✅ Conectar con backend (aunque sea dummy data)

- [x] **Día 3-5**: Editar Transacciones
  - ✅ Modal de edición
  - ✅ API endpoint PUT
  - ✅ Actualización de balance
  - ✅ Validaciones

### Semana 2
- [x] **Día 1-3**: Eliminar Transacciones
  - ✅ Diálogo de confirmación
  - ✅ API endpoint DELETE
  - ✅ Reversar balance de tarjeta
  - ✅ Actualizar UI

- [x] **Día 4-5**: CRUD de Tarjetas (Editar/Eliminar)
  - ✅ Modal de edición de tarjetas
  - ✅ Modal de eliminación de tarjetas
  - ✅ API endpoint PUT /api/cards/:id
  - ✅ API endpoint DELETE /api/cards/:id
  - ✅ Validación: no permitir eliminar si tiene transacciones
  - ✅ Integrado en página de tarjetas

**Entregables Sprint 1**:
- ✅ Página de notificaciones funcional
- ✅ CRUD completo de transacciones
- ✅ CRUD completo de tarjetas

---

## **Sprint 2 - Sistema de Notificaciones (2 semanas)**

### Semana 1
- [x] **Día 1-2**: Setup de Infraestructura
  - ✅ Modelo NotificationSettings en Prisma (completo con todos los campos)
  - ✅ Migración de base de datos ejecutada
  - ✅ Creado DTO `NotificationSettingsDTO` en `lib/interfaces/`
  - ✅ Creado schema de validación Zod en `lib/validations/notification.ts`
  - ✅ Creado `NotificationSettingsService` con métodos helper
  - ✅ API endpoints GET/PUT `/api/notifications/settings`
  - ✅ Integración con Resend (SDK instalado)

- [x] **Día 3-5**: Templates de Emails
  - ✅ Creado EmailService con Resend integration
  - ✅ Templates inline HTML para todos los casos de uso:
    - ✅ Nuevo ingreso (income)
    - ✅ Nuevo gasto (expense)
    - ✅ Alerta de gasto grande (large expense)
    - ✅ Alerta de saldo bajo (low balance)
    - ✅ Nueva tarjeta agregada (card added)
    - ✅ Tarjeta eliminada (card removed)
  - ✅ Sistema de formateo dinámico (currency, dates, etc.)

### Semana 2
- [x] **Día 1-3**: Implementar Triggers (Casos 1, 2, 3)
  - ✅ Notificaciones de transacciones en TransactionService
  - ✅ Notificaciones de cuenta en CardService
  - ✅ Verificación de configuraciones del usuario
  - ✅ Envío asíncrono (no bloquea operaciones)

- [ ] **Día 4-5**: Testing y Refinamiento
  - ⏳ Probar todos los flujos (requiere configurar RESEND_API_KEY)
  - ⏳ Ajustar templates según feedback
  - ⏳ Documentar uso

**Entregables Sprint 2**:
- ✅ Sistema de emails funcional (Resend integrado)
- ✅ Configuración de notificaciones operativa (backend completo)
- ✅ Templates de emails para todos los casos (inline HTML)
- ✅ Triggers implementados (TransactionService y CardService)

**Archivos Creados/Modificados (Sprint 2)**:
- ✅ `prisma/schema.prisma` - Modelo NotificationSettings expandido
- ✅ `lib/interfaces/notification-settings.interface.ts` - DTOs e interfaces
- ✅ `lib/validations/notification.ts` - Schema de validación Zod
- ✅ `lib/services/notification-settings.service.ts` - Servicio con lógica de negocio
- ✅ `app/api/notifications/settings/route.ts` - API endpoints GET/PUT
- ✅ `lib/services/email.service.ts` - EmailService con Resend + templates
- ✅ `lib/services/transaction.service.ts` - Triggers de notificaciones añadidos
- ✅ `lib/services/card.service.ts` - Triggers de notificaciones añadidos
- ✅ `.env.example` - Variables de entorno documentadas
- ✅ `package.json` - Resend SDK añadido

---

## **Sprint 3 - Autenticación y Seguridad (1 semana)**

- [ ] **Día 1-2**: Password Reset Flow
  - Páginas forgot/reset password
  - Token generation y validación
  - Emails de reset

- [ ] **Día 3-5**: Gestión de Sesiones
  - Página de dispositivos activos
  - Logout all devices
  - Session timeout
  - Login history

**Entregables Sprint 3**:
- ✅ Password reset funcional
- ✅ Gestión de sesiones avanzada

---

## **Sprint 4 - Gestión de Categorías** ✅ **COMPLETADO**

### Semana 1
- [x] **Día 1-3**: Gestión de Categorías
  - ✅ Modelo Category en Prisma
  - ✅ CRUD de categorías personalizadas
  - ✅ Interfaces y validaciones
  - ✅ CategoryService con lógica de negocio
  - ✅ API endpoints (GET, POST, PUT, DELETE)
  - ✅ Página de gestión movida a `/categories` (main navigation)
  - ✅ Integración con modal de transacciones
  - ✅ Seed de categorías por defecto (13 categorías)
  - ✅ Sistema multitenant correcto

**Mejoras UX Implementadas:**
- ✅ Categories movido de Settings al sidebar principal
- ✅ Bug de icon selector arreglado (Select → Popover)
- ✅ Bug de colorPresets duplicados arreglado

**Entregables Sprint 4**:
- ✅ Categorías personalizadas funcionando
- ✅ CRUD completo de categorías
- ✅ Integración con transacciones
- ✅ UX mejorada y bugs corregidos

**DIFERIDO PARA MÁS ADELANTE**:
- ⏸️ Reportes Avanzados (Parte 1 y 2)
  - Filtros por fecha personalizados
  - Comparaciones mes a mes / año a año
  - Gráficos adicionales
  - Insights automáticos
- ⏸️ Exportación PDF/Excel
  - Generación de PDFs con gráficos
  - Exportación Excel (.xlsx)
  - Resúmenes semanales/mensuales (Caso 4)

---

## **Sprint 5 - Internacionalización (i18n)** (EN PROGRESO)

### Setup y Configuración
- [ ] **Día 1-2**: Setup next-intl
  - Instalar dependencias (next-intl)
  - Configurar middleware de next-intl
  - Configurar i18n en next.config.mjs
  - Crear estructura de carpetas para traducciones
  - Configurar provider y locale detector

### Traducción de Contenido
- [ ] **Día 3-5**: Traducción completa
  - Crear archivos de traducción: `en.json` y `es.json`
  - Traducir componentes principales:
    - Sidebar y navegación
    - Dashboard
    - Transactions
    - Cards
    - Categories
    - Reports
    - Settings
  - Traducir formularios y modales
  - Traducir mensajes de error y toasts
  - Testing de cambio de idioma

**Idiomas a implementar:**
- ✅ Inglés (en) - Idioma por defecto
- ✅ Español (es)

**Entregables Sprint 5**:
- ✅ next-intl configurado y funcionando
- ✅ Selector de idioma funcional
- ✅ Todo el contenido traducido (EN/ES)
- ✅ Formatos de fecha/hora por locale
- ✅ Formato de moneda adaptable

**DIFERIDO:**
- ⏸️ Importación de datos CSV
- ⏸️ Otros idiomas (PT, FR, etc.)

---

## **Sprint 6 - Pulido Final (1 semana)**

- [ ] **Día 1-2**: GDPR y Privacidad
  - Exportar datos completos
  - Eliminar cuenta
  - Políticas de privacidad

- [ ] **Día 3-4**: Mejoras de Rendimiento
  - Optimizar queries
  - Implementar caché
  - Lazy loading

- [ ] **Día 5**: Seguridad Adicional
  - Rate limiting
  - Account lockout
  - Auditoría

**Entregables Sprint 6**:
- ✅ Compliance GDPR
- ✅ App optimizada
- ✅ Seguridad reforzada

---

---

# 📊 **RESUMEN EJECUTIVO**

## **Estado Actual del Proyecto**

| Área | Completitud | Estado |
|------|-------------|--------|
| **Autenticación** | 60% | ⚠️ Falta password reset |
| **Transacciones** | 40% | ❌ CRUD incompleto |
| **Tarjetas** | 40% | ❌ CRUD incompleto |
| **Reportes** | 50% | ⚠️ Básicos OK, faltan avanzados |
| **Multi-moneda** | 90% | ✅ Casi completo |
| **Notificaciones** | 10% | ❌ Solo UI |
| **Configuración** | 60% | ⚠️ Varios parciales |
| **Exportación** | 30% | ⚠️ Solo CSV |
| **Importación** | 0% | ❌ No implementado |
| **i18n** | 5% | ❌ Solo UI selector |

---

## **Prioridades Críticas**

1. ✅ **Arreglar página de Notificaciones** - 2-3 horas
2. ✅ **CRUD completo Transacciones** - 1 semana
3. ✅ **CRUD completo Tarjetas** - 1 semana
4. ✅ **Sistema de Notificaciones** - 2 semanas
5. ✅ **Password Reset** - 3-4 días

---

## **Timeline Estimado**

- **Sprint 1**: 2 semanas (Crítico + CRUD)
- **Sprint 2**: 2 semanas (Notificaciones)
- **Sprint 3**: 1 semana (Auth & Security)
- **Sprint 4**: 2 semanas (Reportes & Categorías)
- **Sprint 5**: 2 semanas (Import & i18n)
- **Sprint 6**: 1 semana (Pulido)

**TOTAL**: 10 semanas (~2.5 meses) para completar todas las funcionalidades

---

## **Métricas de Éxito**

- [ ] Todas las páginas funcionan sin errores
- [ ] CRUD completo para todas las entidades
- [ ] Sistema de notificaciones enviando emails reales
- [ ] Usuarios pueden importar/exportar datos
- [ ] App disponible en al menos 3 idiomas
- [ ] Performance: Dashboard carga en < 1 segundo
- [ ] Seguridad: Rate limiting activo en APIs
- [ ] Compliance: GDPR completo

---

**Última actualización**: Diciembre 11, 2024
**Versión**: 1.0
**Mantenido por**: Equipo de Desarrollo Wealth Wave
