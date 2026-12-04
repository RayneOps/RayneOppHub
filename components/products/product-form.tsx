"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormSection } from "@/components/ui/form-section";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/ui/submit-button";
import { createProduct, updateProduct } from "@/lib/actions/products";
import { initialFormState } from "@/lib/form-state";
import type { Product } from "@/lib/supabase/types";

export function ProductForm({ product }: { product?: Product }) {
  const action = product ? updateProduct : createProduct;
  const [state, formAction] = useActionState(action, initialFormState);

  return (
    <form action={formAction} className="space-y-6">
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.message && (
        <p
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-200"
        >
          {state.message}
        </p>
      )}
      <FormSection
        title="Product details"
        description="The product or initiative these opportunities belong to."
        icon={<Package className="h-4 w-4" aria-hidden="true" />}
      >
        <Input
          name="name"
          label="Product name"
          required
          maxLength={120}
          defaultValue={product?.name}
          error={state.fieldErrors?.name?.[0]}
        />
        <Textarea
          name="description"
          label="Description"
          rows={4}
          defaultValue={product?.description ?? ""}
          error={state.fieldErrors?.description?.[0]}
        />
        <Input
          name="website_url"
          type="url"
          label="Website"
          placeholder="https://..."
          defaultValue={product?.website_url ?? ""}
          error={state.fieldErrors?.website_url?.[0]}
        />
      </FormSection>
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 -mx-4 flex items-center justify-end gap-2 border-t border-border-subtle bg-surface-container-lowest/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <Button asChild variant="outline">
          <Link href={product ? `/products/${product.id}` : "/products"}>Cancel</Link>
        </Button>
        <SubmitButton pendingText={product ? "Saving..." : "Creating..."}>
          {product ? "Save changes" : "Create product"}
        </SubmitButton>
      </div>
    </form>
  );
}
