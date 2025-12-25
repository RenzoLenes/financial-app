import { z } from 'zod'

// Lista de iconos de Lucide permitidos (populares para categorías)
const allowedIcons = [
  'Utensils',
  'Car',
  'ShoppingCart',
  'Tv',
  'Heart',
  'Home',
  'Plane',
  'BookOpen',
  'Briefcase',
  'Code',
  'TrendingUp',
  'Gift',
  'Plus',
  'DollarSign',
  'CreditCard',
  'Smartphone',
  'Coffee',
  'Music',
  'Film',
  'Dumbbell',
  'Shirt',
  'Bus',
  'Train',
  'Bike',
  'Fuel',
  'Package',
  'Pill',
  'Stethoscope',
  'GraduationCap',
  'Laptop',
  'Lightbulb',
  'Zap',
  'Droplet',
  'Wifi',
  'Phone',
  'Pizza',
  'IceCream',
  'Cake',
  'Beer',
  'Wine',
  'ShoppingBag',
  'Tag',
  'Wallet',
  'PiggyBank',
  'Calculator',
  'Building',
  'Factory',
  'Store',
  'MapPin',
  'Globe',
  'Palmtree',
  'Hotel',
  'Ticket',
  'Camera',
  'Gamepad2',
  'Headphones',
  'Paintbrush',
  'Scissors',
  'Hammer',
  'Wrench',
  'Baby',
  'Cat',
  'Dog',
  'Trees',
  'Leaf',
  'Flower',
  'Sun',
  'Moon',
  'Star',
  'Sparkles',
] as const

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, 'Category name is required')
    .max(50, 'Category name must be less than 50 characters')
    .trim(),
  icon: z
    .string()
    .refine((val) => allowedIcons.includes(val as any), {
      message: 'Invalid icon. Please select a valid icon from the list.',
    }),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
      message: 'Invalid color format. Please use hex format (e.g., #FF5733)',
    }),
  transactionType: z.enum(['income', 'expense'], {
    errorMap: () => ({ message: 'Transaction type must be either income or expense' }),
  }),
})

export const updateCategorySchema = z.object({
  name: z
    .string()
    .min(1, 'Category name is required')
    .max(50, 'Category name must be less than 50 characters')
    .trim()
    .optional(),
  icon: z
    .string()
    .refine((val) => allowedIcons.includes(val as any), {
      message: 'Invalid icon. Please select a valid icon from the list.',
    })
    .optional(),
  color: z
    .string()
    .regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, {
      message: 'Invalid color format. Please use hex format (e.g., #FF5733)',
    })
    .optional(),
})

export type CreateCategoryInput = z.infer<typeof createCategorySchema>
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>
export { allowedIcons }
