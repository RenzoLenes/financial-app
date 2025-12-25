# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Wealth Wave is a Next.js-based personal finance management application with a modern UI built using React 19, Next.js 16, and shadcn/ui components. The app allows users to manage transactions, track cards, view reports, and configure settings.

## Commands

### Development
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

### Build Configuration
- TypeScript build errors are ignored in production (`ignoreBuildErrors: true` in next.config.mjs)
- Images are unoptimized (`unoptimized: true`)

## Architecture

### Project Structure

- **`app/`** - Next.js App Router structure
  - **`(main)/`** - Main application route group with shared layout
    - `dashboard/` - Dashboard page with financial overview
    - `transactions/` - Transaction list with loading states
    - `cards/` - Card management page
    - `reports/` - Financial reports and analytics
    - `settings/` - Settings pages (currency, language, notifications, password, two-factor)
    - `layout.tsx` - Main layout with Sidebar and Header components
  - `login/` - Login page (outside main layout)
  - `layout.tsx` - Root layout with Inter font and Vercel Analytics

- **`components/`**
  - **`finance/`** - Finance-specific components
    - `sidebar.tsx` - Main navigation sidebar (fixed, hidden on mobile)
    - `header.tsx` - Top header with mobile navigation
    - `mobile-sidebar.tsx` - Mobile sidebar implementation
    - `financial-summary.tsx` - Financial summary cards
    - `activity-chart.tsx` - Chart component using Recharts
    - `recent-transactions.tsx` - Recent transactions list
    - `card-carousel.tsx` - Credit card carousel
    - `add-transaction-modal.tsx` - Modal for adding transactions
  - **`settings/`** - Settings-specific components
    - `settings-layout.tsx` - Settings page wrapper
    - `settings-sidebar.tsx` - Settings navigation sidebar
  - **`ui/`** - Reusable UI components from shadcn/ui
    - All shadcn/ui components (button, card, dialog, form, etc.)
    - Custom components like `use-mobile.tsx` for responsive hooks

- **`lib/`**
  - `utils.ts` - Utility functions (currently only `cn` for className merging)
  - `mock-data.ts` - Mock data and types for development

### Data Model

Key types defined in `lib/mock-data.ts`:

- **`Transaction`** - Financial transactions with fields: id, description, category, amount, type (income/expense), date, cardId, status, icon
- **`Card`** - Credit/debit cards with fields: id, name, number, holder, expiry, balance, creditLimit, brand (visa/mastercard/amex), gradient
- **`User`** - User profile with fields: id, name, email, phone, bio, avatar, plan (free/pro/enterprise)

Helper functions:
- `formatCurrency(amount)` - Formats numbers as IDR currency
- `formatDate(dateString)` - Formats ISO date strings to readable format
- `formatTime(dateString)` - Formats ISO date strings to time

### Styling

- **Tailwind CSS v4** with custom configuration
- **Design tokens** defined in `app/globals.css` using CSS variables with OKLCH color space
- **Theme system** with light/dark mode support
  - Sidebar uses a dark theme by default (even in light mode)
  - Custom color palette: primary (purple), success (green), destructive (red), warning (yellow)
- **Custom scrollbar** styling applied globally
- **Responsive design** - Mobile-first with lg breakpoint for desktop sidebar

### Path Aliases

- `@/*` maps to root directory (configured in tsconfig.json)

### Form Handling

- **react-hook-form** for form management
- **zod** for schema validation
- **@hookform/resolvers** for zod integration

### UI Components

- **Radix UI** primitives for accessible components
- **shadcn/ui** component system
- **Recharts** for data visualization
- **date-fns** for date manipulation
- **lucide-react** for icons
- **Sonner** for toast notifications
- **next-themes** for theme switching

### Key Patterns

1. **Route Groups**: The `(main)` folder groups routes that share the sidebar/header layout without affecting the URL structure

2. **Loading States**: Use `loading.tsx` files for React Suspense boundaries (see `app/(main)/transactions/loading.tsx`)

3. **Client Components**: Finance components use `"use client"` directive as they contain interactivity

4. **Responsive Layouts**: Desktop shows fixed sidebar (lg:pl-64), mobile shows Header with hamburger menu

5. **Mock Data**: Currently using static mock data from `lib/mock-data.ts` - replace with API calls when backend is ready

## Development Notes

- The app currently operates with mock data only - no backend integration
- All amounts are stored as integers (IDR cents) and formatted for display
- Currency format is hardcoded to Indonesian Rupiah (IDR)
- TypeScript strict mode is enabled
- Analytics are integrated via Vercel Analytics
