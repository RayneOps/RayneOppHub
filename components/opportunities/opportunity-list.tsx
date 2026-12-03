import Link from "next/link";
import { ArrowRight, ArrowUpDown, CalendarClock, Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getStatusLabel, getStatusTone, ALL_CATEGORIES, OPPORTUNITY_STATUSES, PERSONAL_CATEGORIES, PRODUCT_CATEGORIES } from "@/lib/constants";
import { formatDate, relativeDeadline } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { OpportunityWithProduct } from "@/lib/data/opportunities";

interface OpportunityListProps {
  items: OpportunityWithProduct[];
  total: number;
  products?: { id: string; name: string }[];
  basePath: string;
  fixedType?: "personal" | "product";
  productId?: string;
  showTypeFilter?: boolean;
  params: Record<string, string | undefined>;
  timezone: string;
  pageSize?: number;
}

const fieldClass =
  "h-9 w-full rounded-lg border border-ink-300/90 bg-white px-2.5 text-[13px] text-ink-800 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.08)] dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-200";

export function OpportunityList({
  items,
  total,
  products = [],
  basePath,
  fixedType,
  productId,
  showTypeFilter = false,
  params,
  timezone,
  pageSize = 20,
}: OpportunityListProps) {
  const categories = fixedType ? (fixedType === "personal" ? PERSONAL_CATEGORIES : PRODUCT_CATEGORIES) : ALL_CATEGORIES;
  const addHref = fixedType
    ? `/usman/new?type=${fixedType}${productId ? `&product_id=${productId}` : ""}`
    : `/opportunities/new?type=${params.type === "product" ? "product" : "personal"}${productId ? `&product_id=${productId}` : ""}`;
  const hasFilters = Boolean(params.q || params.status || params.category || params.deadline || params.product || params.type);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-ink-100/80 px-4 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-ink-800">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            <span className="text-[13px] font-medium text-ink-800 dark:text-ink-200">Filters</span>
            {hasFilters && (
              <span className="rounded-full bg-forest-100 px-1.5 py-0.5 text-[10px] font-semibold text-forest-700 dark:bg-forest-900/60 dark:text-forest-200">
                Active
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
            <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
            <span>Sort</span>
            <div className="flex rounded-lg border border-ink-200/90 bg-ink-50/60 p-0.5 dark:border-ink-800 dark:bg-ink-950/40">
              <SortLink
                href={buildUrl(basePath, params, { sort: "deadline", dir: params.sort === "deadline" && params.dir === "desc" ? "asc" : "desc", page: "1" })}
                active={(!params.sort || params.sort === "deadline")}
              >
                Deadline
              </SortLink>
              <SortLink
                href={buildUrl(basePath, params, { sort: "discovery", dir: params.sort === "discovery" && params.dir === "desc" ? "asc" : "desc", page: "1" })}
                active={params.sort === "discovery"}
              >
                Newest
              </SortLink>
            </div>
          </div>
        </div>

        <CardContent className="p-4">
          <form action={basePath} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
            {fixedType && <input type="hidden" name="type" value={fixedType} />}
            {productId && <input type="hidden" name="product" value={productId} />}
            <div className="sm:col-span-2">
              <label htmlFor="q" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={params.q ?? ""}
                  placeholder="Title, organisation, notes..."
                  className={cn(fieldClass, "pl-8")}
                />
              </div>
            </div>
            {showTypeFilter && !fixedType && (
              <FilterField label="Type" htmlFor="type-filter">
                <select id="type-filter" name="type" defaultValue={params.type ?? ""} className={fieldClass}>
                  <option value="">All types</option>
                  <option value="personal">Personal</option>
                  <option value="product">Product</option>
                </select>
              </FilterField>
            )}
            <FilterField label="Status" htmlFor="status">
              <select id="status" name="status" defaultValue={params.status ?? ""} className={fieldClass}>
                <option value="">All statuses</option>
                {OPPORTUNITY_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </FilterField>
            <FilterField label="Category" htmlFor="category">
              <select id="category" name="category" defaultValue={params.category ?? ""} className={fieldClass}>
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </FilterField>
            <FilterField label="Deadline" htmlFor="deadline">
              <select id="deadline" name="deadline" defaultValue={params.deadline ?? "all"} className={fieldClass}>
                <option value="all">All</option>
                <option value="overdue">Overdue</option>
                <option value="next_7">Next 7 days</option>
                <option value="next_30">Next 30 days</option>
                <option value="none">No deadline</option>
              </select>
            </FilterField>
            {products.length > 0 && !productId && (
              <FilterField label="Product" htmlFor="product">
                <select id="product" name="product" defaultValue={params.product ?? ""} className={fieldClass}>
                  <option value="">All products</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </FilterField>
            )}
            <input type="hidden" name="sort" value={params.sort ?? "deadline"} />
            <input type="hidden" name="dir" value={params.dir ?? "asc"} />
            <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-4 xl:col-span-6">
              <Button type="submit" size="sm">
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                Apply filters
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href={basePath}>Clear</Link>
              </Button>
              <span className="ml-auto hidden text-[11px] text-ink-500 sm:inline dark:text-ink-400">
                {total} opportunit{total === 1 ? "y" : "ies"} in this view
              </span>
            </div>
          </form>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title={fixedType === "personal" ? "No personal opportunities match" : "No opportunities match"}
              description="Try clearing filters or add a new opportunity."
              action={{ label: "Add opportunity", href: addHref }}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-ink-200/90 bg-white shadow-[0_1px_2px_rgba(20,20,18,0.03)] dark:border-ink-800 dark:bg-ink-900" role="list">
          {items.map((opp, index) => {
            const rel = opp.deadline_date ? relativeDeadline(opp.deadline_date, timezone) : null;
            return (
              <article
                key={opp.id}
                role="listitem"
                className={cn(
                  "group relative transition-colors hover:bg-ink-50/55 dark:hover:bg-ink-800/25",
                  index > 0 && "border-t border-ink-100/80 dark:border-ink-800/80"
                )}
              >
                <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/opportunities/${opp.id}`}
                        className="truncate text-[14px] font-medium tracking-[-0.01em] text-ink-900 transition-colors group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300"
                      >
                        {opp.title}
                      </Link>
                      <Badge tone={getStatusTone(opp.status)} size="sm" dot>
                        {getStatusLabel(opp.status)}
                      </Badge>
                      {opp.archived_at && (
                        <Badge tone="stone" size="sm">
                          Archived
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-500 dark:text-ink-400">
                      <span className="truncate">{opp.organisation || "No organisation"}</span>
                      <span className="text-ink-300 dark:text-ink-600">·</span>
                      <span className="capitalize">{opp.category.replaceAll("_", " ")}</span>
                      <span className="text-ink-300 dark:text-ink-600">·</span>
                      <span className="capitalize">{opp.opportunity_type}{opp.products?.name ? ` / ${opp.products.name}` : ""}</span>
                      <span className="text-ink-300 dark:text-ink-600">·</span>
                      <span>Discovered {formatDate(opp.discovery_date)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="min-w-[7.5rem] text-right">
                      {rel ? (
                        <>
                          <p
                            className={cn(
                              "text-[12px] font-medium",
                              rel.variant === "overdue" && "text-rose-600 dark:text-rose-400",
                              (rel.variant === "today" || rel.variant === "tomorrow") && "text-amber-600 dark:text-amber-400",
                              rel.variant !== "overdue" && rel.variant !== "today" && rel.variant !== "tomorrow" && "text-ink-700 dark:text-ink-300"
                            )}
                          >
                            {rel.label}
                          </p>
                          <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-ink-400 dark:text-ink-500">
                            <CalendarClock className="h-3 w-3" aria-hidden="true" />
                            {formatDate(opp.deadline_date!)}
                          </p>
                        </>
                      ) : (
                        <p className="text-[11px] text-ink-400 dark:text-ink-500">No deadline</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button asChild variant="ghost" size="sm" className="h-8 px-2.5 text-[12px]">
                        <Link href={`/opportunities/${opp.id}/edit`}>Edit</Link>
                      </Button>
                      <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-[12px]">
                        <Link href={`/opportunities/${opp.id}`}>
                          Open <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Pagination basePath={basePath} params={params} total={total} pageSize={pageSize} />
      {fixedType === "personal" && (
        <div className="text-center">
          <Link href="/opportunities/new" className="inline-flex items-center gap-1 text-[13px] font-medium text-forest-700 hover:underline dark:text-forest-300">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add a new opportunity
          </Link>
        </div>
      )}
    </div>
  );
}

function FilterField({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
        {label}
      </label>
      {children}
    </div>
  );
}

function SortLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-md px-2 py-1 transition-colors",
        active
          ? "bg-white text-ink-800 shadow-sm dark:bg-ink-800 dark:text-ink-100"
          : "text-ink-500 hover:text-ink-800 dark:text-ink-400 dark:hover:text-ink-200"
      )}
    >
      {children}
    </Link>
  );
}

function buildUrl(basePath: string, params: Record<string, string | undefined>, updates: Record<string, string | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...updates })) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function Pagination({
  basePath,
  params,
  total,
  pageSize,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  total: number;
  pageSize: number;
}) {
  const current = Math.max(1, Number(params.page) || 1);
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  if (totalPages <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
      {current > 1 ? (
        <Button asChild variant="outline" size="sm">
          <Link href={buildUrl(basePath, params, { page: String(current - 1) })}>Previous</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          Previous
        </Button>
      )}
      <span className="px-2 text-[11px] text-ink-500 dark:text-ink-400">
        Page {current} of {totalPages}
      </span>
      {current < totalPages ? (
        <Button asChild variant="outline" size="sm">
          <Link href={buildUrl(basePath, params, { page: String(current + 1) })}>Next</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          Next
        </Button>
      )}
    </nav>
  );
}
