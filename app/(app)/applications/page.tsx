import Link from "next/link";
import { BriefcaseBusiness, Filter, FolderKanban } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getApplications } from "@/lib/data/applications";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { ApplicationsView } from "@/components/applications/applications-view";
import { clampPage, toParamRecord, type RawSearchParams } from "@/lib/search-params";

export const metadata = { title: "Applications · Opportunity Hub" };

const fieldClass =
  "h-9 w-full rounded-lg border border-ink-300/90 bg-white px-2.5 text-[13px] text-ink-800 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.08)] dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-200";

const PAGE_SIZE = 50;

export default async function ApplicationsPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);
  const page = clampPage(params.page);
  const sort = params.sort === "decision" || params.sort === "submission" || params.sort === "created" ? params.sort : "follow_up";
  const dir = params.dir === "desc" ? "desc" : "asc";

  const { items, total } = await getApplications(supabase, {
    userId: user.id,
    status: params.status,
    sort,
    dir,
    page,
    pageSize: PAGE_SIZE,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeStatus = APPLICATION_STATUSES.find((status) => status.value === params.status);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pipeline"
        title="Applications"
        description="One workspace for every pursuit: status, submission dates, follow-ups, decisions, and reference numbers."
        actions={
          <Button asChild variant="outline">
            <Link href="/opportunities">
              <BriefcaseBusiness className="h-3.5 w-3.5" aria-hidden="true" />
              Browse opportunities
            </Link>
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-100/80 px-4 py-3 dark:border-ink-800">
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
            <span className="text-[13px] font-medium text-ink-800 dark:text-ink-200">Filter pipeline</span>
            {activeStatus && (
              <Badge tone={activeStatus.tone} size="sm" dot>
                {activeStatus.label}
              </Badge>
            )}
          </div>
          <p className="text-[11px] text-ink-500 dark:text-ink-400">
            {total} application{total === 1 ? "" : "s"} tracked
          </p>
        </div>
        <CardContent className="p-4">
          <form action="/applications" className="flex flex-wrap items-end gap-2.5">
            <div className="w-full sm:w-48">
              <label htmlFor="status" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Status
              </label>
              <select id="status" name="status" defaultValue={params.status ?? ""} className={fieldClass}>
                <option value="">All statuses</option>
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full sm:w-44">
              <label htmlFor="sort" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Sort by
              </label>
              <select id="sort" name="sort" defaultValue={sort} className={fieldClass}>
                <option value="follow_up">Follow-up date</option>
                <option value="decision">Decision date</option>
                <option value="submission">Submission date</option>
                <option value="created">Recently created</option>
              </select>
            </div>
            <div className="w-full sm:w-36">
              <label htmlFor="dir" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Order
              </label>
              <select id="dir" name="dir" defaultValue={dir} className={fieldClass}>
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
            <Button type="submit" size="sm">
              Apply
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/applications">Clear</Link>
            </Button>
          </form>
        </CardContent>
      </Card>

      {items.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <EmptyState
              icon={<FolderKanban className="h-5 w-5" />}
              title={params.status ? "No applications match this filter" : "No applications yet"}
              description={
                params.status
                  ? "Try a different status or clear the filter."
                  : "Approve an opportunity to pursue to create an application."
              }
              action={{ label: params.status ? "Clear filter" : "View opportunities", href: params.status ? "/applications" : "/opportunities" }}
            />
          </CardContent>
        </Card>
      ) : (
        <ApplicationsView items={items} timezone={settings.timezone} />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Button asChild variant="outline" size="sm">
              <Link href={pageHref(params, page - 1)}>Previous</Link>
            </Button>
          )}
          <span className="px-2 text-[11px] text-ink-500 dark:text-ink-400">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Button asChild variant="outline" size="sm">
              <Link href={pageHref(params, page + 1)}>Next</Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

function pageHref(params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, page: String(page) })) {
    if (value) search.set(key, value);
  }
  const query = search.toString();
  return query ? `/applications?${query}` : "/applications";
}
