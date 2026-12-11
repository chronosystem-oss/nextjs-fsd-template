import { redirect } from '@/_app'

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  redirect({ href: '/tasks', locale })
}
