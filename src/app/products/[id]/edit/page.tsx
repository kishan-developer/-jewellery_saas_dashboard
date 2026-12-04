import type { Metadata } from "next";
import { Suspense } from "react";
import { EditProductPageView } from "@/components/ProductFormPage";
import { products } from "@store/lib/products";

type Props = PageProps<"/products/[id]/edit">;

export const metadata: Metadata = { title: "Edit Product" };

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

async function ResolvedProductEdit({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <EditProductPageView id={id} />;
}

export default function EditProductRoute({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading product editor…</p>}>
      <ResolvedProductEdit params={params} />
    </Suspense>
  );
}
