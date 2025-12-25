import { z } from 'zod'

export const updateProfileSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().optional().nullable(),
  bio: z.string().max(200).optional().nullable(),
})

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
