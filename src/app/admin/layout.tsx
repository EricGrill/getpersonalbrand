import { MarketingHeader } from "@/components/marketing/marketing-header"
import { requireAdmin } from "@/lib/admin"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()

  return (
    <>
      <MarketingHeader />
      {children}
    </>
  )
}
