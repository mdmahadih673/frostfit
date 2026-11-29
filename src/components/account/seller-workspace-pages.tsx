import Link from "next/link";
import { ArrowLeft, CircleAlert, PackagePlus, WalletCards } from "lucide-react";

import { SellerAddProductForm } from "./seller-add-product-form";
import { SellerProductsTable } from "./seller-products-table";
import { SellerOrdersTable } from "./seller-orders-table";
import { SellerSettingsForm } from "./seller-settings-form";
import { SellerAnalyticsDashboard } from "./seller-analytics-dashboard";
import { SellerReviewsTable } from "./seller-reviews-table";

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <p className="caption-3 uppercase tracking-[0.14em] text-[#788079]">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.055em] text-[#1d2c27] sm:text-4xl">{title}</h1>
        <p className="body-6 mt-3 max-w-2xl text-pretty text-[#69736c]">{description}</p>
      </div>
      {action}
    </header>
  );
}

function PreviewNotice({ children = "This is a UI preview. Changes are not saved yet." }: { children?: string }) {
  return (
    <div className="flex items-start gap-2 rounded-xl bg-[#f4f1e8] px-4 py-3 text-sm text-[#766641]">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export function SellerAddProductPage({ sellerId }: { sellerId: string }) {
  return (
    <div className="space-y-7">
      <PageHeading
        eyebrow="Catalog"
        title="Add product"
        description="Create a product listing for your FrostFit store."
        action={
          <Link href="/dashboard/products" className="inline-flex items-center gap-2 text-sm font-medium text-[#526158] hover:text-[#1d2c27]">
            <ArrowLeft aria-hidden="true" className="size-4" />
            My products
          </Link>
        }
      />
      <SellerAddProductForm sellerId={sellerId} />
    </div>
  );
}

export function SellerProductsPage({ sellerId }: { sellerId: string }) {
  return (
    <div className="space-y-7">
      <PageHeading
        eyebrow="Catalog"
        title="My products"
        description="Review and manage the products listed in your store."
        action={
          <Link href="/dashboard/products/new" className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1d2c27] px-4 text-sm font-medium text-white transition-colors hover:bg-[#344a42]">
            <PackagePlus aria-hidden="true" className="size-4" /> Add product
          </Link>
        }
      />
      <section className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
        <SellerProductsTable sellerId={sellerId} />
      </section>
    </div>
  );
}

export function SellerOrdersPage({ sellerId }: { sellerId: string }) {
  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Fulfillment" title="My orders" description="Review orders that include products from your store." />
      <section className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
        <SellerOrdersTable sellerId={sellerId} />
      </section>
    </div>
  );
}

export function SellerReviewsPage({ sellerId }: { sellerId: string }) {
  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Customer feedback" title="Reviews" description="Read ratings and feedback customers leave on your products." />
      <section className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
        <SellerReviewsTable sellerId={sellerId} />
      </section>
    </div>
  );
}

export function SellerAnalyticsPage({ sellerId }: { sellerId: string }) {
  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Performance" title="Analytics" description="Understand how your products and store are performing." />
      <SellerAnalyticsDashboard sellerId={sellerId} />
    </div>
  );
}

export function SellerPayoutsPage() {
  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Finance" title="Payouts" description="Review your seller balance and manage how you receive payments." />
      <PreviewNotice>Payout setup is not connected. No payment or bank details are being collected.</PreviewNotice>
      <section className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <article className="rounded-3xl bg-[#1d2c27] p-6 text-white sm:p-8">
          <div className="flex items-center gap-3">
            <WalletCards aria-hidden="true" className="size-5 text-[#c8d2ca]" />
            <p className="text-sm text-[#c8d2ca]">Available for payout</p>
          </div>
          <p className="mt-6 text-4xl font-semibold tracking-[-0.05em]">—</p>
          <p className="mt-2 text-sm text-[#c8d2ca]">Balance will appear when order payments are connected.</p>
        </article>
        <article className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-6 sm:p-8">
          <p className="text-sm font-semibold text-[#1d2c27]">Payout method</p>
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[#cbd2cc] bg-white p-5">
            <div>
              <p className="text-sm font-medium text-[#536057]">No payout method added</p>
              <p className="mt-1 text-xs text-[#89918b]">Payment provider setup is coming later.</p>
            </div>
            <button type="button" disabled className="shrink-0 rounded-full bg-[#1d2c27] px-4 py-2 text-xs font-medium text-white opacity-50 disabled:cursor-not-allowed">Connect</button>
          </div>
        </article>
      </section>
    </div>
  );
}

export function SellerSettingsPage() {
  return (
    <div className="space-y-7">
      <PageHeading eyebrow="Store" title="Store settings" description="Manage the public details customers will see for your store." />
      <PreviewNotice>Store settings are a UI preview. Your changes will not be saved yet.</PreviewNotice>
      <section className="rounded-3xl border border-[#e1e4df] bg-[#f9faf8] p-5 sm:p-7">
        <h2 className="text-lg font-semibold text-[#1d2c27]">Store profile</h2>
        <p className="mt-1 text-sm text-[#788079]">Basic information for your seller profile.</p>
        <div className="mt-5">
          <SellerSettingsForm />
        </div>
      </section>
    </div>
  );
}
