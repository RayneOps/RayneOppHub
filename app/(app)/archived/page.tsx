import Link from "next/link";
import { Archive, ArchiveRestore, BriefcaseBusiness, Package, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getOpportunities } from "@/lib/data/opportunities";
import { getProducts } from "@/lib/data/products";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { SubmitButton } from "@/components/ui/submit-button";
import { restoreOpportunity, permanentlyDeleteOpportunity } from "@/lib/actions/opportunities";
import { restoreProduct, deleteProduct } from "@/lib/actions/products";

export const metadata = { title: "Archived · Opportunity Hub" };

export default async function ArchivedPage() {
  const { supabase, user } = await requireUser();
  const [{ items: opportunities }, allProducts] = await Promise.all([
    getOpportunities(supabase, { userId: user.id, archivedOnly: true, pageSize: 100, sort: "created", dir: "desc" }),
    getProducts(supabase, user.id, true),
  ]);
  const products = allProducts.filter((product) => product.archived_at);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Store"
        title="Archived"
        description="Archived items are hidden from active lists. Restore them, or permanently delete them when they have no linked records."
      />

      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-ink-100/90 px-4 py-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400">
              <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600 dark:text-ink-300">Opportunities</h2>
          </div>
          <span className="font-mono text-[10px] text-ink-400 dark:text-ink-500">{opportunities.length}</span>
        </div>
        <CardContent className="p-0">
          {opportunities.length === 0 ? (
            <EmptyState
              icon={<Archive className="h-5 w-5" />}
              title="No archived opportunities"
              description="Archived opportunities will appear here."
              className="py-10"
            />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
              {opportunities.map((opportunity) => (
                <li key={opportunity.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/opportunities/${opportunity.id}`}
                      className="truncate text-[13px] font-medium text-ink-900 hover:text-forest-700 hover:underline dark:text-ink-100 dark:hover:text-forest-300"
                    >
                      {opportunity.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-400">{opportunity.organisation || "No organisation"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <form action={restoreOpportunity.bind(null, opportunity.id)}>
                      <SubmitButton variant="outline" size="sm" pendingText="Restoring...">
                        <ArchiveRestore className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Restore
                      </SubmitButton>
                    </form>
                    <form action={permanentlyDeleteOpportunity.bind(null, opportunity.id)}>
                      <ConfirmSubmit
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-900/30"
                        message={`Permanently delete "${opportunity.title}"? This cannot be undone.`}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </ConfirmSubmit>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-3 border-b border-ink-100/90 px-4 py-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-ink-100 text-ink-500 dark:bg-ink-800 dark:text-ink-400">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600 dark:text-ink-300">Products</h2>
          </div>
          <span className="font-mono text-[10px] text-ink-400 dark:text-ink-500">{products.length}</span>
        </div>
        <CardContent className="p-0">
          {products.length === 0 ? (
            <EmptyState
              icon={<Archive className="h-5 w-5" />}
              title="No archived products"
              description="Archived products will appear here."
              className="py-10"
            />
          ) : (
            <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
              {products.map((product) => (
                <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${product.id}`}
                      className="truncate text-[13px] font-medium text-ink-900 hover:text-forest-700 hover:underline dark:text-ink-100 dark:hover:text-forest-300"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-500 dark:text-ink-400">{product.description || "No description"}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <form action={restoreProduct.bind(null, product.id)}>
                      <SubmitButton variant="outline" size="sm" pendingText="Restoring...">
                        <ArchiveRestore className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Restore
                      </SubmitButton>
                    </form>
                    <form action={deleteProduct.bind(null, product.id)}>
                      <ConfirmSubmit
                        variant="ghost"
                        size="sm"
                        className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-900/30"
                        message={`Permanently delete product "${product.name}"? This cannot be undone.`}
                      >
                        <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </ConfirmSubmit>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
