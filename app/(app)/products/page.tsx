import Link from "next/link";
import { ArrowUpRight, Globe2, Package, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getProducts, countActiveOpportunitiesByProduct } from "@/lib/data/products";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { SubmitButton } from "@/components/ui/submit-button";
import { seedStarterProductsAction } from "@/lib/actions/products";

export const metadata = { title: "Products · Opportunity Hub" };

export default async function ProductsPage() {
  const { supabase, user } = await requireUser();
  const products = await getProducts(supabase, user.id);
  const counts = await Promise.all(
    products.map(async (product) => ({
      productId: product.id,
      count: await countActiveOpportunitiesByProduct(supabase, user.id, product.id),
    }))
  );
  const countMap = new Map(counts.map((entry) => [entry.productId, entry.count]));
  const activeTotal = counts.reduce((sum, entry) => sum + entry.count, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Portfolio"
        title="Products"
        description="Track grants, accelerators, credits, pilots, and partnerships for each product you build."
        actions={
          <>
            {products.length === 0 && (
              <form action={seedStarterProductsAction}>
                <SubmitButton variant="outline">Add starter products</SubmitButton>
              </form>
            )}
            <Button asChild>
              <Link href="/products/new">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add product
              </Link>
            </Button>
          </>
        }
      />

      {products.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          <MetricCard label="Products" value={products.length} icon={<Package className="h-4 w-4" />} />
          <MetricCard label="Active product opportunities" value={activeTotal} icon={<ArrowUpRight className="h-4 w-4" />} tone="success" />
        </div>
      )}

      {products.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<Package className="h-5 w-5" />}
              title="No products yet"
              description="Add a product, or populate the three starter products from your business profile."
              action={{ label: "Add product", href: "/products/new" }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => {
            const active = countMap.get(product.id) ?? 0;
            return (
              <Card key={product.id} className="group relative overflow-hidden transition-[border-color,box-shadow] hover:border-ink-300 hover:shadow-[0_10px_30px_-24px_rgba(20,20,18,0.4)] dark:hover:border-ink-700">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-inset ring-blue-600/10 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-300/10">
                      <Package className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <Badge tone={active > 0 ? "blue" : "neutral"} size="sm" dot>
                      {active} active
                    </Badge>
                  </div>
                  <Link href={`/products/${product.id}`} className="mt-3 block text-[14px] font-semibold tracking-[-0.01em] text-ink-900 hover:text-forest-700 dark:text-ink-100 dark:hover:text-forest-300">
                    <span className="absolute inset-0" aria-hidden="true" />
                    {product.name}
                  </Link>
                  <p className="mt-1 line-clamp-2 min-h-9 text-[12px] leading-[18px] text-ink-500 dark:text-ink-400">
                    {product.description || "No description yet."}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-ink-100 pt-3 dark:border-ink-800">
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-forest-700 dark:text-forest-300">
                      Open product <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {product.website_url && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-ink-400 dark:text-ink-500">
                        <Globe2 className="h-3 w-3" aria-hidden="true" />
                        Website
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  tone = "neutral",
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  tone?: "neutral" | "success";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-200/90 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(20,20,18,0.025)] dark:border-ink-800 dark:bg-ink-900">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">{label}</p>
        <p className="mt-1 text-xl font-semibold tracking-tight text-ink-900 tabular-nums dark:text-ink-100">{value}</p>
      </div>
      <span
        className={
          tone === "success"
            ? "flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-inset ring-emerald-600/10 dark:bg-emerald-900/30 dark:text-emerald-300"
            : "flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700"
        }
      >
        {icon}
      </span>
    </div>
  );
}
