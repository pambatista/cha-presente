import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PresentesClient } from './presentes-client'

export default async function PresentesPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <PresentesClient userId={user.id} />
}
