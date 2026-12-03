import { requireUser } from "@/lib/auth";
import { PageHeader } from "@/components/ui/page-header";
import { ProductForm } from "@/components/products/product-form";

export const metadata = { title: "Add product · Opportunity Hub" };

export default async function NewProductPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        eyebrow="Portfolio"
        title="Add product"
        description="Products are the businesses or initiatives you track product opportunities for."
      />
      <ProductForm />
    </div>
  );
}
