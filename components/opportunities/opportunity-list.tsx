import Link from "next/link";
import { ArrowUpRight, CalendarClock, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { EmptyState } from "@/components/ui/empty-state";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  ALL_CATEGORIES,
  OPPORTUNITY_STATUSES,
  PERSONAL_CATEGORIES,
  PRODUCT_CATEGORIES,
  getStatusLabel,
  getStatusTone,
} from "@/lib/constants";
import { approveOpportunity, restoreOpportunity, setUnderReview } from "@/lib/actions/opportunities";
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
  "h-10 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 text-body-medium text-on-surface outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-2 focus:ring-primary/20";

const urgencyClass = {
  overdue: "bg-error-container text-on-error-container",
  today: "bg-warning-container text-on-warning-container",
  tomorrow: "bg-warning-container text-on-warning-container",
  soon: "bg-primary-fixed text-on-primary-fixed",
  future: "bg-surface-container-low text-on-surface-variant",
} as const;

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
  const categories: readonly { value: string; label: string }[] = fixedType
    ? fixedType === "personal"
      ? PERSONAL_CATEGORIES
      : PRODUCT_CATEGORIES
    : ALL_CATEGORIES;
  const addHref = fixedType
    ? `/usman/new?type=${fixedType}${productId ? `&product_id=${productId}` : ""}`
    : `/opportunities/new?type=${params.type === "product" ? "product" : "personal"}${productId ? `&product_id=${productId}` : ""}`;
  const advancedActive = Boolean(params.category || params.deadline || params.product || params.type);
  const hasFilters = Boolean(params.q || params.status || advancedActive);
  const sortKey = params.sort === "discovery" ? "discovery" : "deadline";

  return (
    <div className="space-y-4">
      {/* Search, sort and advanced filters */}
      <form action={basePath} className="space-y-3">
        {fixedType && <input type="hidden" name="type" value={fixedType} />}
        {productId && <input type="hidden" name="product" value={productId} />}
        {params.status && <input type="hidden" name="status" value={params.status} />}
        <input type="hidden" name="sort" value={params.sort ?? "deadline"} />
        <input type="hidden" name="dir" value={params.dir ?? "asc"} />

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={params.q ?? ""}
              placeholder="Search title, organisation or notes"
              aria-label="Search opportunities"
              className={cn(fieldClass, "h-11 pl-9")}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" className="h-11 flex-1 sm:flex-none">
              Search
            </Button>
            <div className="flex rounded-lg border border-outline-variant bg-surface-container-lowest p-0.5" role="group" aria-label="Sort order">
              <SortLink
                href={buildUrl(basePath, params, { sort: "deadline", dir: sortKey === "deadline" && params.dir !== "desc" ? "desc" : "asc", page: undefined })}
                active={sortKey === "deadline"}
              >
                Deadline
              </SortLink>
              <SortLink
                href={buildUrl(basePath, params, { sort: "discovery", dir: "desc", page: undefined })}
                active={sortKey === "discovery"}
              >
                Newest
              </SortLink>
            </div>
          </div>
        </div>

        <details open={advancedActive} className="group rounded-xl border border-border-subtle bg-surface-container-lowest">
          <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-label-large text-on-surface marker:hidden [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            More filters
            {advancedActive && <span className="rounded-full bg-primary-fixed px-2 py-0.5 text-label-small text-on-primary-fixed">Active</span>}
            <span className="ml-auto text-body-small text-on-surface-variant group-open:hidden">Show</span>
            <span className="ml-auto hidden text-body-small text-on-surface-variant group-open:inline">Hide</span>
          </summary>
          <div className="grid gap-3 border-t border-border-subtle p-4 sm:grid-cols-2 lg:grid-cols-4">
            {showTypeFilter && !fixedType && (
              <FilterField label="Type" htmlFor="type-filter">
                <select id="type-filter" name="type" defaultValue={params.type ?? ""} className={fieldClass}>
                  <option value="">All types</option>
                  <option value="personal">Personal</option>
                  <option value="product">Product</option>
                </select>
              </FilterField>
            )}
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
                <option value="all">Any time</option>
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
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
              <Button type="submit" size="sm">
                Apply filters
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href={basePath}>Reset</Link>
              </Button>
            </div>
          </div>
        </details>
      </form>

      {/* Status chips */}
      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:flex-wrap sm:px-0" aria-label="Filter by status">
        <StatusChip href={buildUrl(basePath, params, { status: undefined, page: undefined })} active={!params.status}>
          All
        </StatusChip>
        {OPPORTUNITY_STATUSES.map((status) => (
          <StatusChip
            key={status.value}
            href={buildUrl(basePath, params, { status: status.value, page: undefined })}
            active={params.status === status.value}
          >
            {status.label}
          </StatusChip>
        ))}
      </nav>

      <p className="text-body-small text-on-surface-variant" aria-live="polite">
        {total} opportunit{total === 1 ? "y" : "ies"}
        {hasFilters ? " match your filters" : ""}
      </p>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-10">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title={hasFilters ? "No opportunities match" : "Nothing here yet"}
              description={hasFilters ? "Try clearing filters or add a new opportunity." : "Capture your first opportunity to start tracking it."}
              action={{ label: "Add opportunity", href: addHref }}
            />
          </CardContent>
        </Card>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-3" role="list">
          {items.map((opp) => (
            <li key={opp.id}>
              <OpportunityCard opp={opp} timezone={timezone} />
            </li>
          ))}
        </ul>
      )}

      <Pagination basePath={basePath} params={params} total={total} pageSize={pageSize} />
      {fixedType === "personal" && (
        <div className="text-center">
          <Link href="/opportunities/new" className="inline-flex items-center gap-1 text-label-large text-primary hover:underline">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add a new opportunity
          </Link>
        </div>
      )}
    </div>
  );
}

function OpportunityCard({ opp, timezone }: { opp: OpportunityWithProduct; timezone: string }) {
  const rel = opp.deadline_date ? relativeDeadline(opp.deadline_date, timezone) : null;
  const archived = Boolean(opp.archived_at);

  return (
    <article className="card-lift flex h-full flex-col rounded-xl border border-border-subtle bg-surface-container-lowest p-4 shadow-[0_1px_2px_rgba(18,20,23,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <Badge tone={getStatusTone(opp.status)} size="sm" dot>
            {getStatusLabel(opp.status)}
          </Badge>
          {archived && (
            <Badge tone="stone" size="sm">
              Archived
            </Badge>
          )}
        </div>
        {rel ? (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-label-small font-medium",
              urgencyClass[rel.variant]
            )}
          >
            <CalendarClock className="h-3 w-3" aria-hidden="true" />
            {rel.label}
          </span>
        ) : (
          <span className="shrink-0 text-label-small text-on-surface-variant">No deadline</span>
        )}
      </div>

      <Link href={`/opportunities/${opp.id}`} className="group mt-3 block">
        <h3 className="line-clamp-2 font-headline text-title-small text-on-surface transition-colors group-hover:text-primary">
          {opp.title}
        </h3>
      </Link>
      <p className="mt-1 truncate text-body-small text-on-surface-variant">
        {opp.organisation || "No organisation"}
        <span aria-hidden="true"> · </span>
        <span className="capitalize">{opp.category.replaceAll("_", " ")}</span>
        {opp.products?.name ? (
          <>
            <span aria-hidden="true"> · </span>
            {opp.products.name}
          </>
        ) : null}
      </p>

      {opp.deadline_date && (
        <p className="mt-2 text-body-small text-on-surface-variant">Due {formatDate(opp.deadline_date)}</p>
      )}

      <div className="mt-auto flex items-center gap-2 pt-4">
        <PrimaryAction opp={opp} />
        <Button asChild variant="ghost" size="sm" className="h-10 shrink-0 px-3">
          <Link href={`/opportunities/${opp.id}`} aria-label={`Details for ${opp.title}`}>
            Details
          </Link>
        </Button>
      </div>
    </article>
  );
}

/** One contextual next step per opportunity, matching the Stitch card actions. */
function PrimaryAction({ opp }: { opp: OpportunityWithProduct }) {
  const buttonClass = "h-10 flex-1";

  if (opp.archived_at) {
    return (
      <form action={restoreOpportunity.bind(null, opp.id)} className="flex-1">
        <SubmitButton variant="outline" className="h-10 w-full" pendingText="Restoring…">
          Restore
        </SubmitButton>
      </form>
    );
  }

  if (opp.application) {
    const status = opp.application.status;
    const label =
      status === "preparing"
        ? "Continue draft"
        : status === "won" || status === "rejected"
          ? "View outcome"
          : status === "interview_invited" || status === "shortlisted"
            ? "View application"
            : "View submission";
    return (
      <Button asChild className={buttonClass}>
        <Link href={`/applications/${opp.application.id}`}>
          {label}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </Button>
    );
  }

  if (opp.status === "discovered") {
    return (
      <form action={setUnderReview.bind(null, opp.id)} className="flex-1">
        <SubmitButton variant="outline" className="h-10 w-full" pendingText="Updating…">
          Evaluate
        </SubmitButton>
      </form>
    );
  }

  return (
    <form action={approveOpportunity.bind(null, opp.id)} className="flex-1">
      <ConfirmSubmit className="h-10 w-full" message="Approve to pursue and create an application?" pendingText="Creating…">
        Pursue
      </ConfirmSubmit>
    </form>
  );
}

function FilterField({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-label-medium text-on-surface-variant">
        {label}
      </label>
      {children}
    </div>
  );
}

function StatusChip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={cn(
        "inline-flex h-9 shrink-0 items-center rounded-full border px-3.5 text-label-large transition-colors",
        active
          ? "border-primary bg-primary text-on-primary"
          : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary/40 hover:text-on-surface"
      )}
    >
      {children}
    </Link>
  );
}

function SortLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-10 items-center rounded-md px-3 text-label-large transition-colors",
        active ? "bg-primary-fixed text-on-primary-fixed" : "text-on-surface-variant hover:text-on-surface"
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
    <nav className="flex items-center justify-center gap-3" aria-label="Pagination">
      {current > 1 ? (
        <Button asChild variant="outline" size="sm">
          <Link href={buildUrl(basePath, params, { page: String(current - 1) })}>Previous</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled>
          Previous
        </Button>
      )}
      <span className="px-2 text-body-small text-on-surface-variant">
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
