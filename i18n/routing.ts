import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  // Lista de todos los locales soportados
  locales: ['en', 'es'],

  // Usado cuando no hay coincidencia de locale
  defaultLocale: 'en',

  // Siempre mostrar el prefijo de locale en la URL
  localePrefix: 'always'
})

// Re-exportar locales para uso en otros archivos
export const locales = routing.locales
export type Locale = (typeof locales)[number]
