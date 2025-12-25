import { NextResponse } from 'next/server'
import { requireUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { UserService } from '@/lib/services'
import { extractStoragePathFromUrl } from '@/lib/utils/storage'

export async function POST(request: Request) {
  try {
    const user = await requireUser()
    const supabase = await createClient()

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 2MB)' }, { status: 400 })
    }

    // Obtener avatar actual del usuario para eliminarlo después
    const currentUser = await UserService.getUserById(user.id)
    const oldAvatarPath = extractStoragePathFromUrl(currentUser?.avatar_url)

    // Subir nueva imagen
    const ext = file.name.split('.').pop()
    const fileName = `${Date.now()}.${ext}`
    const filePath = `${user.id}/${fileName}`

    const { data, error } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      })

    if (error) throw error

    // Eliminar imagen antigua si existe
    if (oldAvatarPath) {
      console.log('🗑️ Intentando eliminar avatar antiguo:', oldAvatarPath)
      const { data: deleteData, error: deleteError } = await supabase.storage
        .from('avatars')
        .remove([oldAvatarPath])

      if (deleteError) {
        console.error('❌ Error al eliminar avatar antiguo:', deleteError)
      } else {
        console.log('✅ Avatar antiguo eliminado exitosamente:', deleteData)
      }
    } else {
      console.log('ℹ️ No hay avatar antiguo para eliminar')
    }

    const { data: signed } = supabase.storage
      .from('avatars')
      .getPublicUrl(filePath)

    return NextResponse.json({ url: signed.publicUrl })
  } catch (error) {
    console.error('Avatar upload error:', error)
    return NextResponse.json(
      { error: 'Failed to upload avatar' },
      { status: 500 }
    )
  }
}
