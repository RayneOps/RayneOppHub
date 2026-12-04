import Link from "next/link";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getApplications } from "@/lib/data/applications";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { ApplicationsView } from "@/components/applications/applications-view";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { clampPage, toParamRecord, type RawSearchParams } from "@/lib/search-params";

export const metadata = { title: "Applications · Opportunity Hub" };

const PAGE_SIZE = 100;

const SORT_OPTIONS = [
  { value: "follow_up", label: "Follow-up date" },
  { value: "decision", label: "Expected decision" },
  { value: "submission", label: "Submission date" },
  { value: "created", label: "Recently added" },
] as const;

type ApplicationSort = (typeof SORT_OPTIONS)[number]["value"];

function isApplicationSort(value: string | undefined): value is ApplicationSort {
  return SORT_OPTIONS.some((option) => option.value === value);
}

function isApplicationStatus(value: string | undefined): value is (typeof APPLICATION_STATUSES)[number]["value"] {
  return APPLICATION_STATUSES.some((status) => status.value === value);
}

export default async function ApplicationsPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);

  const status = isApplicationStatus(params.status) ? params.status : undefined;
  const sort: ApplicationSort = isApplicationSort(params.sort) ? params.sort : "follow_up";
  const dir = params.dir === "desc" ? "desc" : "asc";
  const page = clampPage(params.page);

  const { items, total } = await getApplications(supabase, {
    userId: user.id,
    status,
    sort,
    dir,
    page,
    pageSize: PAGE_SIZE,
  });

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (target: number) => {
    const search = new URLSearchParams();
    if (status) search.set("status", status);
    if (sort !== "follow_up") search.set("sort", sort);
    if (dir !== "asc") search.set("dir", dir);
    if (target > 1) search.set("page", String(target));
    const query = search.toString();
    return query ? `/applications?${query}` : "/applications";
  };

  const fieldClass =
    "h-9 w-full rounded-lg border border-ink-200 bg-white px-2.5 text-[13px] text-ink-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20 dark:border-ink-800 dark:bg-ink-900 dark:text-ink-100";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pipeline"
        title="Applications"
        description="Every application you have decided to pursue, from preparation through to outcome. Applications are created when an opportunity is approved to pursue."
      />

      <Card>
        <CardContent>
          <form method="get" action="/applications" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="status" className="mb-1.5 block text-[12px] font-medium text-ink-600 dark:text-ink-300">
                Status
              </label>
              <select id="status" name="status" defaultValue={status ?? ""} className={fieldClass}>
                <option value="">All statuses</option>
                {APPLICATION_STATUSES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="sort" className="mb-1.5 block text-[12px] font-medium text-ink-600 dark:text-ink-300">
                Sort by
              </label>
              <select id="sort" name="sort" defaultValue={sort} className={fieldClass}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="dir" className="mb-1.5 block text-[12px] font-medium text-ink-600 dark:text-ink-300">
                Order
              </label>
              <select id="dir" name="dir" defaultValue={dir} className={fieldClass}>
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="h-9 rounded-lg bg-primary px-4 text-[13px] font-medium text-on-primary hover:bg-primary-container"
              >
                Apply
              </button>
              <Link href="/applications" className="h-9 inline-flex items-center px-2 text-[13px] text-ink-500 hover:text-ink-900 dark:text-ink-400">
                Clear
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      <ApplicationsView items={items} timezone={settings.timezone} />

      {totalPages > 1 && (
        <nav className="flex items-center justify-center gap-4 text-[13px]" aria-label="Pagination">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="font-medium text-primary hover:underline">
              Previous
            </Link>
          ) : (
            <span className="text-ink-400">Previous</span>
          )}
          <span className="text-ink-500">
            Page {page} of {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={pageHref(page + 1)} className="font-medium text-primary hover:underline">
              Next
            </Link>
          ) : (
            <span className="text-ink-400">Next</span>
          )}
        </nav>
      )}
    </div>
  );
}
