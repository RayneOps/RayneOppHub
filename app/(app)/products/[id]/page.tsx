import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getProduct } from "@/lib/data/products";
import { getOpportunities } from "@/lib/data/opportunities";
import { getTodayInTimeZone, formatDate } from "@/lib/dates";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { archiveProduct, deleteProduct, restoreProduct } from "@/lib/actions/products";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const product = await getProduct(supabase, user.id, id);
  if (!product) notFound();

  const settings = await getSettingsOrDefaults(supabase, user.id);
  const { items } = await getOpportunities(supabase, {
    userId: user.id,
    productId: product.id,
    pageSize: 50,
    today: getTodayInTimeZone(settings.timezone),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Products
        </Link>
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href={`/products/${product.id}/edit`}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Edit
            </Link>
          </Button>
          {product.archived_at ? (
            <form action={restoreProduct.bind(null, product.id)}>
              <SubmitButton variant="outline" size="sm">Restore</SubmitButton>
            </form>
          ) : (
            <form action={archiveProduct.bind(null, product.id)}>
              <ConfirmSubmit
                variant="outline"
                size="sm"
                message="Archive this product? Products with active opportunities cannot be archived."
              >
                Archive
              </ConfirmSubmit>
            </form>
          )}
        </div>
      </div>

      <header className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/10 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-300/10">
          <Package className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title text-ink-900 dark:text-ink-100">{product.name}</h1>
            {product.is_seeded && <Badge tone="neutral">Starter</Badge>}
            {product.archived_at && <Badge tone="stone">Archived</Badge>}
          </div>
          <p className="mt-2 max-w-2xl whitespace-pre-wrap text-[13px] leading-6 text-ink-600 dark:text-ink-300">
            {product.description || "No description yet."}
          </p>
          {product.website_url && (
            <a
              href={product.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-forest-700 hover:underline dark:text-forest-300"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {product.website_url}
            </a>
          )}
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-ink-200/90 bg-white px-4 py-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Linked opportunities</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-ink-900 tabular-nums dark:text-ink-100">{items.length}</p>
        </div>
        <div className="rounded-xl border border-ink-200/90 bg-white px-4 py-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Product status</p>
          <p className="mt-1 text-sm font-medium text-ink-900 dark:text-ink-100">{product.archived_at ? "Archived" : "Active"}</p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3">
          <CardTitle>Product opportunities</CardTitle>
          <Button asChild variant="outline" size="sm">
            <Link href={`/opportunities/new?type=product&product_id=${product.id}`}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add opportunity
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <EmptyState
              icon={<ArrowUpRight className="h-5 w-5" />}
              title="No opportunities linked"
              description="Add a grant, accelerator, pilot, credits opportunity, or partnership."
              action={{
                label: "Add product opportunity",
                href: `/opportunities/new?type=product&product_id=${product.id}`,
              }}
              className="py-10"
            />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
              {items.map((opportunity) => (
                <li key={opportunity.id}>
                  <Link
                    href={`/opportunities/${opportunity.id}`}
                    className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {opportunity.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {opportunity.organisation || "No organisation"}
                        {opportunity.deadline_date ? ` · Deadline ${formatDate(opportunity.deadline_date)}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge tone={getStatusTone(opportunity.status)} size="sm" dot>
                        {getStatusLabel(opportunity.status)}
                      </Badge>
                      <ArrowUpRight className="h-3.5 w-3.5 text-ink-300 transition-colors group-hover:text-forest-600 dark:text-ink-600 dark:group-hover:text-forest-300" aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {product.archived_at && items.length === 0 && (
        <Card className="border-rose-200 dark:border-rose-900/60">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-[13px] font-medium text-rose-700 dark:text-rose-300">Danger zone</p>
              <p className="mt-0.5 text-[11px] text-rose-600/80 dark:text-rose-400/80">
                Permanently delete this archived product. Only possible when it has no linked opportunities.
              </p>
            </div>
            <form action={deleteProduct.bind(null, product.id)}>
              <ConfirmSubmit
                variant="destructive"
                size="sm"
                message="Permanently delete this product? This cannot be undone."
              >
                <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Delete product
              </ConfirmSubmit>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
