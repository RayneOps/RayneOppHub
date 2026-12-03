import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getOpportunities } from "@/lib/data/opportunities";
import { getProducts } from "@/lib/data/products";
import { getTodayInTimeZone } from "@/lib/dates";
import { OpportunityList } from "@/components/opportunities/opportunity-list";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import {
  clampPage,
  isDeadlineFilter,
  isOpportunitySort,
  isSortDirection,
  toParamRecord,
  type RawSearchParams,
} from "@/lib/search-params";

export const metadata = { title: "Opportunities · Opportunity Hub" };

export default async function OpportunitiesPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);
  const type = params.type === "product" ? "product" : params.type === "personal" ? "personal" : undefined;
  const page = clampPage(params.page);
  const sort = isOpportunitySort(params.sort) ? params.sort : "deadline";
  const dir = isSortDirection(params.dir) ? params.dir : "asc";
  const deadline = isDeadlineFilter(params.deadline) ? params.deadline : "all";

  const [{ items, total }, products] = await Promise.all([
    getOpportunities(supabase, {
      userId: user.id,
      type,
      productId: params.product,
      status: params.status,
      category: params.category,
      q: params.q,
      deadline,
      sort,
      dir,
      page,
      pageSize: 20,
      today: getTodayInTimeZone(settings.timezone),
    }),
    getProducts(supabase, user.id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Pipeline"
        title="Opportunities"
        description="Every personal and product opportunity in one place, sorted by what needs attention next."
        actions={
          <>
            <Button asChild variant="outline">
              <Link href="/products">
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                Products
              </Link>
            </Button>
            <Button asChild>
              <Link href="/opportunities/new">
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add opportunity
              </Link>
            </Button>
          </>
        }
      />
      <OpportunityList
        items={items}
        total={total}
        products={products}
        basePath="/opportunities"
        showTypeFilter
        params={params}
        timezone={settings.timezone}
      />
    </div>
  );
}
