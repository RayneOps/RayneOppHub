"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { BriefcaseBusiness, CalendarClock, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { createOpportunity, updateOpportunity } from "@/lib/actions/opportunities";
import { PERSONAL_CATEGORIES, PRODUCT_CATEGORIES, COMMON_TIMEZONES, EFFORT_ESTIMATES, COMMON_CURRENCIES } from "@/lib/constants";
import { initialFormState } from "@/lib/form-state";
import type { Opportunity } from "@/lib/supabase/types";

interface OpportunityFormProps {
  mode: "create" | "edit";
  products: { id: string; name: string }[];
  defaultType?: "personal" | "product";
  defaultProductId?: string;
  opportunity?: Opportunity;
  today: string;
}

export function OpportunityForm({
  mode,
  products,
  defaultType = "personal",
  defaultProductId,
  opportunity,
  today,
}: OpportunityFormProps) {
  const action = mode === "create" ? createOpportunity : updateOpportunity;
  const [state, formAction] = useActionState(action, initialFormState);
  const [type, setType] = useState<"personal" | "product">(
    opportunity?.opportunity_type ?? defaultType
  );

  const categories = type === "personal" ? PERSONAL_CATEGORIES : PRODUCT_CATEGORIES;
  const errors = state.fieldErrors ?? {};
  const cancelHref = opportunity ? `/opportunities/${opportunity.id}` : type === "product" ? "/products" : "/opportunities";

  return (
    <form action={formAction} className="space-y-6">
      {opportunity && <input type="hidden" name="id" value={opportunity.id} />}
      {state.message && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-200"
        >
          {state.message}
        </p>
      )}

      <FormSection
        title="Opportunity"
        description="What it is, where you found it, and who is offering it."
        icon={<BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Input
              name="title"
              label="Title"
              required
              maxLength={200}
              defaultValue={opportunity?.title}
              error={errors.title?.[0]}
            />
          </div>
          <Input
            name="organisation"
            label="Organisation"
            maxLength={120}
            defaultValue={opportunity?.organisation ?? ""}
            error={errors.organisation?.[0]}
          />
          <Select
            name="opportunity_type"
            label="Type"
            options={[
              { value: "personal", label: "Personal" },
              { value: "product", label: "Product" },
            ]}
            value={type}
            onChange={(event) => setType(event.target.value as "personal" | "product")}
            error={errors.opportunity_type?.[0]}
          />
          <Select
            key={type}
            name="category"
            label="Category"
            placeholder="Select category"
            options={categories}
            defaultValue={opportunity?.opportunity_type === type ? opportunity.category : undefined}
            required
            error={errors.category?.[0]}
          />
          {type === "product" && (
            <div>
              {products.length === 0 ? (
                <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-200">
                  No products yet.{" "}
                  <Link href="/products/new" className="underline">
                    Add a product
                  </Link>{" "}
                  before creating a product opportunity.
                </p>
              ) : (
                <Select
                  name="product_id"
                  label="Product"
                  placeholder="Select product"
                  options={products.map((product) => ({ value: product.id, label: product.name }))}
                  defaultValue={opportunity?.product_id ?? defaultProductId}
                  required
                  error={errors.product_id?.[0]}
                />
              )}
            </div>
          )}
          <Input
            name="source_url"
            type="url"
            label="Source URL"
            placeholder="https://..."
            defaultValue={opportunity?.source_url ?? ""}
            error={errors.source_url?.[0]}
          />
          <Input
            name="application_url"
            type="url"
            label="Application URL"
            placeholder="https://..."
            defaultValue={opportunity?.application_url ?? ""}
            error={errors.application_url?.[0]}
          />
          <Input
            name="discovery_date"
            type="date"
            label="Discovery date"
            required
            defaultValue={opportunity?.discovery_date ?? today}
            error={errors.discovery_date?.[0]}
          />
          <Input
            name="expected_decision_date"
            type="date"
            label="Expected decision date"
            defaultValue={opportunity?.expected_decision_date ?? ""}
            error={errors.expected_decision_date?.[0]}
          />
        </div>
      </FormSection>

      <FormSection
        title="Deadline"
        description="When the window closes, in the timezone that matters to the funder."
        icon={<CalendarClock className="h-4 w-4" aria-hidden="true" />}
      >
        <div className="grid gap-4 sm:grid-cols-3">
          <Input
            name="deadline_date"
            type="date"
            label="Deadline date"
            defaultValue={opportunity?.deadline_date ?? ""}
            error={errors.deadline_date?.[0]}
          />
          <Input
            name="deadline_time"
            type="time"
            label="Deadline time"
            defaultValue={opportunity?.deadline_time?.slice(0, 5) ?? ""}
            error={errors.deadline_time?.[0]}
          />
          <Select
            name="deadline_timezone"
            label="Deadline timezone"
            options={COMMON_TIMEZONES.map((timezone) => ({ value: timezone, label: timezone }))}
            defaultValue={opportunity?.deadline_timezone ?? "Africa/Lagos"}
            error={errors.deadline_timezone?.[0]}
          />
        </div>
      </FormSection>

      <FormSection
        title="Details"
        description="Eligibility, requirements, benefits, value, and the effort required to pursue it."
        icon={<ListChecks className="h-4 w-4" aria-hidden="true" />}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea
            name="eligibility"
            label="Eligibility"
            defaultValue={opportunity?.eligibility ?? ""}
            error={errors.eligibility?.[0]}
          />
          <Textarea
            name="requirements"
            label="Requirements"
            defaultValue={opportunity?.requirements ?? ""}
            error={errors.requirements?.[0]}
          />
          <Textarea
            name="benefits"
            label="Benefits"
            defaultValue={opportunity?.benefits ?? ""}
            error={errors.benefits?.[0]}
          />
          <Textarea
            name="non_cash_benefits"
            label="Non-cash benefits"
            defaultValue={opportunity?.non_cash_benefits ?? ""}
            error={errors.non_cash_benefits?.[0]}
          />
          <Input
            name="cash_value"
            type="number"
            min="0"
            step="0.01"
            label="Cash value"
            defaultValue={opportunity?.cash_value ?? ""}
            error={errors.cash_value?.[0]}
          />
          <Select
            name="currency"
            label="Currency"
            options={COMMON_CURRENCIES.map((currency) => ({ value: currency, label: currency }))}
            defaultValue={opportunity?.currency ?? "USD"}
            error={errors.currency?.[0]}
          />
          <Input
            name="geographic_restrictions"
            label="Geographic restrictions"
            maxLength={500}
            defaultValue={opportunity?.geographic_restrictions ?? ""}
            error={errors.geographic_restrictions?.[0]}
          />
          <Input
            name="age_restrictions"
            label="Age restrictions"
            maxLength={200}
            defaultValue={opportunity?.age_restrictions ?? ""}
            error={errors.age_restrictions?.[0]}
          />
          <Select
            name="effort_estimate"
            label="Effort estimate"
            placeholder="Select effort"
            options={EFFORT_ESTIMATES}
            defaultValue={opportunity?.effort_estimate ?? ""}
            error={errors.effort_estimate?.[0]}
          />
        </div>
        <Textarea
          name="research_notes"
          label="Research notes"
          rows={6}
          defaultValue={opportunity?.research_notes ?? ""}
          error={errors.research_notes?.[0]}
        />
      </FormSection>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex items-center justify-end gap-2 border-t border-border-subtle bg-surface-container-lowest/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <Button asChild variant="outline">
          <Link href={cancelHref}>Cancel</Link>
        </Button>
        <SubmitButton pendingText={mode === "create" ? "Creating..." : "Saving..."}>
          {mode === "create" ? "Create opportunity" : "Save changes"}
        </SubmitButton>
      </div>
    </form>
  );
}
