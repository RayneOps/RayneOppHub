import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getOpportunity } from "@/lib/data/opportunities";
import { getProducts } from "@/lib/data/products";
import { getTodayInTimeZone } from "@/lib/dates";
import { PageHeader } from "@/components/ui/page-header";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";

export default async function EditOpportunityPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, user } = await requireUser();
  const opportunity = await getOpportunity(supabase, user.id, id);
  if (!opportunity) notFound();

  const [settings, products] = await Promise.all([
    getSettingsOrDefaults(supabase, user.id),
    getProducts(supabase, user.id),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          href={`/opportunities/${opportunity.id}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-100"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to opportunity
        </Link>
      </div>
      <PageHeader eyebrow="Edit" title="Edit opportunity" description={opportunity.title} />
      <OpportunityForm
        mode="edit"
        opportunity={opportunity}
        products={products.map((product) => ({ id: product.id, name: product.name }))}
        today={getTodayInTimeZone(settings.timezone)}
      />
    </div>
  );
}
