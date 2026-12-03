import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, FileText, Paperclip, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getMaterial } from "@/lib/data/materials";
import { getStatusLabel, getStatusTone } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { MaterialForm } from "@/components/materials/material-form";
import { deleteMaterial } from "@/lib/actions/materials";

export default async function MaterialDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const material = await getMaterial(supabase, user.id, id);
  if (!material) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/materials"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Materials
        </Link>
        <div className="flex items-center gap-2">
          {material.applications && (
            <Button asChild variant="outline" size="sm">
              <Link href={`/applications/${material.applications.id}`}>
                Application <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          )}
          <form action={deleteMaterial.bind(null, material.id)}>
            <ConfirmSubmit
              variant="ghost"
              size="sm"
              message={`Permanently delete material "${material.name}"?`}
            >
              <Trash2 className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              Delete
            </ConfirmSubmit>
          </form>
        </div>
      </div>

      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700 ring-1 ring-inset ring-forest-700/10 dark:bg-forest-900/40 dark:text-forest-300 dark:ring-forest-300/10">
          <Paperclip className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="page-title text-ink-900 dark:text-ink-100">{material.name}</h1>
            <Badge tone={getStatusTone(material.status, "material")} dot>
              {getStatusLabel(material.status, "material")}
            </Badge>
          </div>
          <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-400">
            {material.applications?.opportunities?.title || "Linked application"}
          </p>
        </div>
      </header>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-ink-400" aria-hidden="true" />
              Material details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <MaterialForm material={material} applicationId={material.application_id} />
          </CardContent>
        </Card>

        <aside className="space-y-4">
          <Card>
            <CardContent className="space-y-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">Linked application</p>
              {material.applications ? (
                <>
                  <div>
                    <p className="text-[13px] font-medium leading-5 text-ink-900 dark:text-ink-100">
                      {material.applications.opportunities?.title || "Application"}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="w-full">
                    <Link href={`/applications/${material.applications.id}`}>
                      Open application <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </>
              ) : (
                <p className="text-[12px] text-ink-500 dark:text-ink-400">No linked application.</p>
              )}
            </CardContent>
          </Card>

          {material.file_reference && (
            <Card>
              <CardContent className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-400 dark:text-ink-500">File reference</p>
                <p className="break-all rounded-lg bg-ink-50 px-2.5 py-2 font-mono text-[10px] leading-5 text-ink-600 dark:bg-ink-950/40 dark:text-ink-300">
                  {material.file_reference}
                </p>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>
    </div>
  );
}
