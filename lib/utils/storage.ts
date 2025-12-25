/**
 * Extrae el path del archivo desde una URL pública de Supabase Storage
 * @param url - URL pública del archivo (ej: https://xxx.supabase.co/storage/v1/object/public/avatars/user-id/file.jpg)
 * @returns El path del archivo (ej: user-id/file.jpg) o null si no es válido
 */
export function extractStoragePathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null

  try {
    // Formato: https://xxx.supabase.co/storage/v1/object/public/BUCKET_NAME/PATH
    const match = url.match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)/)
    return match ? match[1] : null
  } catch {
    return null
  }
}
