import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser, getSettingsOrDefaults } from "@/lib/auth";
import { getOpportunities } from "@/lib/data/opportunities";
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

export const metadata = { title: "Usman · Opportunity Hub" };

export default async function UsmanPage({ searchParams }: { searchParams: RawSearchParams }) {
  const { supabase, user } = await requireUser();
  const settings = await getSettingsOrDefaults(supabase, user.id);
  const params = toParamRecord(await searchParams);
  const page = clampPage(params.page);
  const sort = isOpportunitySort(params.sort) ? params.sort : "deadline";
  const dir = isSortDirection(params.dir) ? params.dir : "asc";
  const deadline = isDeadlineFilter(params.deadline) ? params.deadline : "all";

  const { items, total } = await getOpportunities(supabase, {
    userId: user.id,
    type: "personal",
    status: params.status,
    category: params.category,
    q: params.q,
    deadline,
    sort,
    dir,
    page,
    pageSize: 20,
    today: getTodayInTimeZone(settings.timezone),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Personal track"
        title="Usman"
        description="Scholarships, fellowships, competitions, grants, programmes, and every opportunity that is personally yours."
        actions={
          <Button asChild>
            <Link href="/usman/new?type=personal">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add personal opportunity
            </Link>
          </Button>
        }
      />
      <OpportunityList
        items={items}
        total={total}
        basePath="/usman"
        fixedType="personal"
        params={params}
        timezone={settings.timezone}
      />
    </div>
  );
}
