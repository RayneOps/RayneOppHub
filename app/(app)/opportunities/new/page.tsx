import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getProducts } from "@/lib/data/products";
import { getTodayInTimeZone } from "@/lib/dates";
import { PageHeader } from "@/components/ui/page-header";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { toParamRecord, type RawSearchParams } from "@/lib/search-params";

export const metadata = { title: "Add opportunity · Opportunity Hub" };

export default async function NewOpportunityPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const [settings, products] = await Promise.all([
    getSettingsOrDefaults(supabase, user.id),
    getProducts(supabase, user.id),
  ]);
  const params = toParamRecord(await searchParams);
  const type = params.type === "product" ? "product" : "personal";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Capture"
        title="Add opportunity"
        description="Capture the opportunity while you have the details. Everything can be edited later."
      />
      <OpportunityForm
        mode="create"
        products={products.map((product) => ({ id: product.id, name: product.name }))}
        defaultType={type}
        defaultProductId={params.product_id}
        today={getTodayInTimeZone(settings.timezone)}
      />
    </div>
  );
}
