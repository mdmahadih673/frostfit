"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Banknote, BarChart3, Boxes, Clock3, Image as ImageIcon, LayoutDashboard, MessageSquareText, PackageSearch, ShieldCheck, Store, Tags, Users, WalletCards } from "lucide-react";

const links = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Pending products", href: "/dashboard/admin/pending-products", icon: Clock3 },
  { label: "Analytics", href: "/dashboard/admin/analytics", icon: BarChart3 },
  { label: "Seller management", href: "/dashboard/admin/sellers", icon: Store },
  { label: "Review moderation", href: "/dashboard/admin/reviews", icon: MessageSquareText },
  { label: "Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Activity log", href: "/dashboard/admin/activity", icon: Activity },
  { label: "Payout requests", href: "/dashboard/admin/payouts", icon: WalletCards },
  { label: "Seller payments", href: "/dashboard/admin/payments", icon: Banknote },
  { label: "Catalog management", href: "/dashboard/admin/catalog-management", icon: Tags },
  { label: "Hero banner", href: "/dashboard/admin/hero-banner", icon: ImageIcon },
  { label: "Catalog health", href: "/dashboard/admin/catalog", icon: Boxes },
  { label: "Recent listings", href: "/dashboard/admin/recent-listings", icon: PackageSearch },
];

export function AdminDashboardNavigation({ name, email }: { name: string; email: string }) {
  const pathname = usePathname();

  return (
    <aside className="h-fit rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-4 lg:sticky lg:top-28">
      <div className="rounded-2xl bg-[#1d2c27] p-4 text-white"><span className="flex size-10 items-center justify-center rounded-xl bg-white/10"><ShieldCheck aria-hidden="true" className="size-5" /></span><p className="mt-4 text-sm font-semibold">Admin console</p><p className="mt-1 truncate text-xs text-[#bdc8c0]">{name}</p><p className="truncate text-xs text-[#bdc8c0]">{email}</p></div>
      <nav aria-label="Admin dashboard" className="mt-4 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
        {links.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return <Link key={href} href={href} aria-current={isActive ? "page" : undefined} className={`flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d2c27] ${isActive ? "bg-[#1d2c27] font-medium text-white" : "text-[#626b64] hover:bg-[#edf0ec] hover:text-[#1d2c27]"}`}><Icon aria-hidden="true" className="size-4 shrink-0" /><span>{label}</span></Link>;
        })}
      </nav>
      <div className="mt-5 hidden rounded-2xl bg-[#edf0ec] p-4 lg:block"><p className="text-sm font-medium text-[#1d2c27]">Platform controls</p><p className="mt-1 text-xs leading-5 text-[#6b746d]">Review listings, sellers, customers, and feedback.</p></div>
    </aside>
  );
}
