import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, FileText, FolderKanban, Package, Search as SearchIcon } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { searchAll } from "@/lib/data/search";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { toParamRecord, type RawSearchParams } from "@/lib/search-params";

export const metadata = { title: "Search · Opportunity Hub" };

const GROUP_STYLES = {
  opportunities: {
    title: "Opportunities",
    icon: <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />,
    iconClass: "bg-forest-50 text-forest-700 ring-forest-700/10 dark:bg-forest-900/40 dark:text-forest-300 dark:ring-forest-300/10",
  },
  products: {
    title: "Products",
    icon: <Package className="h-3.5 w-3.5" aria-hidden="true" />,
    iconClass: "bg-blue-50 text-blue-700 ring-blue-700/10 dark:bg-blue-900/30 dark:text-blue-300 dark:ring-blue-300/10",
  },
  applications: {
    title: "Applications",
    icon: <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />,
    iconClass: "bg-violet-50 text-violet-700 ring-violet-700/10 dark:bg-violet-900/30 dark:text-violet-300 dark:ring-violet-300/10",
  },
  materials: {
    title: "Materials",
    icon: <FileText className="h-3.5 w-3.5" aria-hidden="true" />,
    iconClass: "bg-amber-50 text-amber-700 ring-amber-700/10 dark:bg-amber-900/30 dark:text-amber-300 dark:ring-amber-300/10",
  },
} as const;

export default async function SearchPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const params = toParamRecord(await searchParams);
  const query = params.q?.trim() ?? "";
  const results = query ? await searchAll(supabase, user.id, query) : null;

  const total = results
    ? results.opportunities.length + results.products.length + results.applications.length + results.materials.length
    : 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Workspace"
        title="Search"
        description="Find opportunities, products, applications, and materials without leaving your workspace."
      />

      <Card>
        <CardContent className="p-3 sm:p-4">
          <form action="/search" className="flex items-center gap-2" role="search">
            <div className="relative flex-1">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Title, organisation, reference, notes..."
                className="h-11 w-full rounded-xl border border-ink-300/90 bg-white pl-10 pr-3 text-sm text-ink-900 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] placeholder:text-ink-400 focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.09)] dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-100 dark:placeholder:text-ink-500"
                aria-label="Search workspace"
                autoFocus
              />
            </div>
            <Button type="submit" size="lg" className="h-11">
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {!results ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<SearchIcon className="h-5 w-5" />}
              title="Search your workspace"
              description="Enter at least two characters to search across every workspace record."
            />
            <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-2 sm:grid-cols-4">
              <QuickLink href="/opportunities" label="Opportunities" icon={GROUP_STYLES.opportunities.icon} />
              <QuickLink href="/products" label="Products" icon={GROUP_STYLES.products.icon} />
              <QuickLink href="/applications" label="Applications" icon={GROUP_STYLES.applications.icon} />
              <QuickLink href="/materials" label="Materials" icon={GROUP_STYLES.materials.icon} />
            </div>
          </CardContent>
        </Card>
      ) : results.query.length < 2 ? (
        <p className="text-center text-sm text-ink-500 dark:text-ink-400">Enter at least two characters.</p>
      ) : total === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<SearchIcon className="h-5 w-5" />}
              title="No matches"
              description={`Nothing matched "${results.query}". Try a broader term or search a different field.`}
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <p className="text-[12px] text-ink-500 dark:text-ink-400">
              <span className="font-medium text-ink-800 dark:text-ink-200">{total}</span> result{total === 1 ? "" : "s"} for &ldquo;{results.query}&rdquo;
            </p>
            <Link href="/search" className="text-[11px] text-ink-400 hover:text-ink-700 hover:underline dark:text-ink-500 dark:hover:text-ink-200">
              Clear search
            </Link>
          </div>

          {results.opportunities.length > 0 && (
            <ResultGroup kind="opportunities" count={results.opportunities.length}>
              {results.opportunities.map((opportunity) => (
                <li key={opportunity.id}>
                  <Link href={`/opportunities/${opportunity.id}`} className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {opportunity.title}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {opportunity.organisation || "No organisation"}
                        {opportunity.deadline_date ? ` · Deadline ${formatDate(opportunity.deadline_date)}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {opportunity.archived_at && <Badge tone="neutral" size="sm">Archived</Badge>}
                      <Badge tone={getStatusTone(opportunity.status)} size="sm">
                        {getStatusLabel(opportunity.status)}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ResultGroup>
          )}

          {results.products.length > 0 && (
            <ResultGroup kind="products" count={results.products.length}>
              {results.products.map((product) => (
                <li key={product.id}>
                  <Link href={`/products/${product.id}`} className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">{product.description || "No description"}</p>
                    </div>
                    {product.archived_at && <Badge tone="neutral" size="sm">Archived</Badge>}
                  </Link>
                </li>
              ))}
            </ResultGroup>
          )}

          {results.applications.length > 0 && (
            <ResultGroup kind="applications" count={results.applications.length}>
              {results.applications.map((application) => (
                <li key={application.id}>
                  <Link href={`/applications/${application.id}`} className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {application.opportunities?.title || "Application"}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {application.reference_number ? `Ref ${application.reference_number}` : "Application record"}
                      </p>
                    </div>
                    <Badge tone={getStatusTone(application.status, "application")} size="sm" dot>
                      {getStatusLabel(application.status, "application")}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ResultGroup>
          )}

          {results.materials.length > 0 && (
            <ResultGroup kind="materials" count={results.materials.length}>
              {results.materials.map((material) => (
                <li key={material.id}>
                  <Link href={`/materials/${material.id}`} className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-ink-50/60 dark:hover:bg-ink-800/20">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {material.name}
                      </p>
                    </div>
                    <Badge tone={getStatusTone(material.status, "material")} size="sm" dot>
                      {getStatusLabel(material.status, "material")}
                    </Badge>
                  </Link>
                </li>
              ))}
            </ResultGroup>
          )}
        </div>
      )}
    </div>
  );
}

function ResultGroup({
  kind,
  count,
  children,
}: {
  kind: keyof typeof GROUP_STYLES;
  count: number;
  children: React.ReactNode;
}) {
  const style = GROUP_STYLES[kind];
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-ink-100/90 px-4 py-2.5 dark:border-ink-800">
        <div className="flex items-center gap-2">
          <span className={`flex h-6 w-6 items-center justify-center rounded-md ring-1 ring-inset ${style.iconClass}`}>{style.icon}</span>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-600 dark:text-ink-300">{style.title}</h2>
        </div>
        <span className="font-mono text-[10px] text-ink-400 dark:text-ink-500">{count}</span>
      </div>
      <ul className="divide-y divide-ink-100 dark:divide-ink-800" role="list">
        {children}
      </ul>
    </Card>
  );
}

function QuickLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between gap-1 rounded-lg border border-ink-200/80 bg-white px-2.5 py-2 text-[11px] font-medium text-ink-600 transition-colors hover:border-ink-300 hover:bg-ink-50 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-300 dark:hover:border-ink-700 dark:hover:bg-ink-800"
    >
      <span className="flex items-center gap-1.5">
        {icon}
        {label}
      </span>
      <ArrowUpRight className="h-3 w-3 text-ink-300 dark:text-ink-600" aria-hidden="true" />
    </Link>
  );
}
