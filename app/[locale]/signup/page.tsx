import { redirect } from 'next/navigation'
import { getUser } from '@/lib/auth'
import { SignupForm } from '@/components/auth/signup-form'

export default async function SignupPage() {
  const user = await getUser()

  // If already logged in, redirect to dashboard
  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <SignupForm />
    </div>
  )
}
