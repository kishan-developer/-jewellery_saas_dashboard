import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetailPageView } from "@/components/ProductDetailPage";
import { products } from "@store/lib/products";

type Props = PageProps<"/products/[id]">;

export const metadata: Metadata = { title: "Product Details" };

export function generateStaticParams() {
  return products.map((product) => ({ id: product.id }));
}

async function ResolvedProductDetail({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return <ProductDetailPageView id={id} />;
}

export default function ProductDetailRoute({ params }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading product…</p>}>
      <ResolvedProductDetail params={params} />
    </Suspense>
  );
}
