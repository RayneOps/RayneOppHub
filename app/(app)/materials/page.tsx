import Link from "next/link";
import { ArrowUpRight, FileStack, Filter, Paperclip, Plus, Search } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMaterials } from "@/lib/data/materials";
import { getApplicationOptions } from "@/lib/data/applications";
import { MATERIAL_STATUSES, getStatusLabel, getStatusTone } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { MaterialForm } from "@/components/materials/material-form";
import { toParamRecord, type RawSearchParams } from "@/lib/search-params";

export const metadata = { title: "Materials · Opportunity Hub" };

const fieldClass =
  "h-9 w-full rounded-lg border border-ink-300/90 bg-white px-2.5 text-[13px] text-ink-800 shadow-[0_1px_1px_rgba(20,20,18,0.02)] outline-none transition-[border-color,box-shadow] focus:border-forest-600 focus:shadow-[0_0_0_3px_rgba(30,92,74,0.08)] dark:border-ink-700 dark:bg-ink-950/40 dark:text-ink-200";

export default async function MaterialsPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const params = toParamRecord(await searchParams);
  const [materials, applications] = await Promise.all([
    getMaterials(supabase, { userId: user.id, status: params.status, q: params.q }),
    getApplicationOptions(supabase, user.id),
  ]);

  const applicationOptions = applications.map((application) => ({
    id: application.id,
    label: application.opportunities?.title || `Application ${application.id.slice(0, 8)}`,
  }));
  const ready = materials.filter((material) => material.status === "ready" || material.status === "submitted").length;
  const activeStatus = MATERIAL_STATUSES.find((status) => status.value === params.status);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assets"
        title="Materials"
        description="Track essays, references, transcripts, forms, and attachments. Everything an application needs, in one place."
        actions={
          <Button asChild>
            <Link href="#new-material">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add material
            </Link>
          </Button>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="In this view" value={materials.length} icon={<FileStack className="h-4 w-4" />} />
        <MetricCard label="Ready or submitted" value={ready} icon={<Paperclip className="h-4 w-4" />} tone="success" />
        <MetricCard label="Not ready" value={materials.length - ready} icon={<Filter className="h-4 w-4" />} tone="warning" />
      </div>

      <Card>
        <CardContent className="p-4">
          <form action="/materials" className="flex flex-wrap items-end gap-2.5">
            <div className="min-w-[220px] flex-1">
              <label htmlFor="q" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <input
                  id="q"
                  name="q"
                  type="search"
                  defaultValue={params.q ?? ""}
                  placeholder="Search materials..."
                  className={`${fieldClass} pl-8`}
                />
              </div>
            </div>
            <div className="w-full sm:w-44">
              <label htmlFor="status" className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-ink-500 dark:text-ink-400">
                Status
              </label>
              <select id="status" name="status" defaultValue={params.status ?? ""} className={fieldClass}>
                <option value="">All statuses</option>
                {MATERIAL_STATUSES.map((status) => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
            <Button type="submit" size="sm">
              Apply
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/materials">Clear</Link>
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="space-y-3">
          {activeStatus && (
            <div className="flex items-center gap-2 text-[11px] text-ink-500 dark:text-ink-400">
              Filtered by
              <Badge tone={activeStatus.tone} size="sm" dot>
                {activeStatus.label}
              </Badge>
            </div>
          )}
          {materials.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <EmptyState
                  icon={<FileStack className="h-5 w-5" />}
                  title={params.q || params.status ? "No materials match" : "No materials yet"}
                  description={
                    params.q || params.status
                      ? "Try a different search or clear the filters."
                      : "Add your first material using the form, or open an application."
                  }
                  action={{ label: "View applications", href: "/applications" }}
                />
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {materials.map((material) => (
                <Link
                  key={material.id}
                  href={`/materials/${material.id}`}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-ink-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(20,20,18,0.025)] transition-[border-color,box-shadow] hover:border-ink-300 hover:shadow-[0_8px_20px_-16px_rgba(20,20,18,0.3)] dark:border-ink-800 dark:bg-ink-900 dark:hover:border-ink-700"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700">
                      <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-900 group-hover:text-forest-700 dark:text-ink-100 dark:group-hover:text-forest-300">
                        {material.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-ink-500 dark:text-ink-400">
                        {material.applications?.opportunities?.title || "Linked application"}
                      </p>
                      {material.description && (
                        <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-ink-600 dark:text-ink-300">{material.description}</p>
                      )}
                      {material.file_reference && (
                        <p className="mt-1 max-w-md truncate font-mono text-[10px] text-ink-400 dark:text-ink-500">{material.file_reference}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={getStatusTone(material.status, "material")} size="sm" dot>
                      {getStatusLabel(material.status, "material")}
                    </Badge>
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-300 transition-colors group-hover:text-forest-600 dark:text-ink-600 dark:group-hover:text-forest-300" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <Card className="h-fit scroll-mt-24 lg:sticky lg:top-24" id="new-material">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-forest-600 dark:text-forest-300" aria-hidden="true" />
              Add material
            </CardTitle>
          </CardHeader>
          <CardContent>
            {applicationOptions.length === 0 ? (
              <EmptyState
                title="No applications"
                description="Approve an opportunity first, then track its materials."
                action={{ label: "View opportunities", href: "/opportunities" }}
                className="py-6"
              />
            ) : (
              <MaterialForm applications={applicationOptions} />
            )}
          </CardContent>
        </Card>
      </div>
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
  tone?: "neutral" | "success" | "warning";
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
            : tone === "warning"
              ? "flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 ring-1 ring-inset ring-amber-600/10 dark:bg-amber-900/30 dark:text-amber-300"
              : "flex h-8 w-8 items-center justify-center rounded-lg bg-ink-50 text-ink-500 ring-1 ring-inset ring-ink-200/70 dark:bg-ink-800 dark:text-ink-400 dark:ring-ink-700"
        }
      >
        {icon}
      </span>
    </div>
  );
}
