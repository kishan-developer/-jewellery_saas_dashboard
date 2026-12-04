"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Badge, Card, PageHeader, StatCard } from "@/components/ui";
import { metalRatesData } from "@/lib/dashboardData";
import { formatCompact, formatPercent, formatPrice } from "@/lib/format";
import { deleteManagedProduct, useManagedProducts } from "@/lib/productStore";

export function ProductDetailPageView({ id }: { id: string }) {
  const router = useRouter();
  const products = useManagedProducts();
  const product = products.find((p) => p.id === id);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!product) {
    return (
      <section className="card max-w-xl">
        <Badge tone="amber">Not found</Badge>
        <h1 className="mt-3 text-xl font-semibold">Product not found</h1>
        <p className="mt-1 text-sm text-muted">This product does not exist or was deleted.</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark"
        >
          ← Back to Products
        </Link>
      </section>
    );
  }

  const gallery = product.images.length ? product.images : product.image ? [product.image] : [];
  const activeImage = gallery[selectedImageIdx] ?? gallery[0];
  const discountRatio =
    product.compareAtPrice && product.compareAtPrice > product.price ? 1 - product.price / product.compareAtPrice : 0;

  const ratePerGram24k = metalRatesData.gold24kPer10g / 10;
  const estMetalValue = Math.round(product.netWeightGrams * ratePerGram24k * (product.purityPercentage / 100));
  const estMaking = Math.round(estMetalValue * (product.makingChargePercent / 100));
  const estGst = Math.round((estMetalValue + estMaking + product.stoneCharges) * (product.gstPercent / 100));

  const handleDelete = () => {
    deleteManagedProduct(product.id);
    router.push("/products");
  };

  return (
    <>
      <PageHeader
        title={product.name}
        subtitle={`${product.sku} · ${product.metal} · /products/${product.slug}`}
        badge={product.status}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/products"
              className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-ink"
            >
              ← All Products
            </Link>
            <Link
              href={`/products/${product.id}/edit`}
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              Edit Product
            </Link>
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                Delete
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 p-1">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg bg-white px-2.5 py-1 text-xs text-ink"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        }
      />

      {/* Top KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Selling Price"
          value={formatPrice(product.price)}
          hint={discountRatio > 0 ? `${formatPercent(discountRatio, 0)} off ${formatPrice(product.compareAtPrice!)}` : "inclusive of taxes"}
        />
        <StatCard
          label="Vault Stock"
          value={`${product.stockQty} pcs`}
          hint={product.stockQty <= product.reorderLevel ? `Low stock · reorder at ${product.reorderLevel}` : product.branch}
        />
        <StatCard label="Units Sold" value={`${product.units}`} hint={`Revenue ${formatCompact(product.units * product.price)}`} />
        <StatCard label="Customer Rating" value={`${product.rating.toFixed(1)} ★`} hint={`${product.reviewCount} verified reviews`} />
      </div>

      {/* Gallery + Details Grid */}
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-12">
        {/* Image Gallery */}
        <Card title={`Product Gallery (${gallery.length})`} subtitle="Click any thumbnail to inspect" className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-line bg-canvas">
            {activeImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={activeImage} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted">No product image</div>
            )}
            {selectedImageIdx === 0 && (
              <span className="absolute top-3 left-3 rounded-full bg-obsidian/85 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-gold-light uppercase">
                Primary Image
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2.5">
              {gallery.map((src, idx) => (
                <button
                  key={`${src.slice(0, 40)}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`relative aspect-square overflow-hidden rounded-xl border transition-all ${
                    idx === selectedImageIdx ? "border-primary ring-2 ring-primary/30" : "border-line opacity-75 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={`${product.name} view ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </Card>

        {/* Details & Breakdown */}
        <div className="space-y-5 lg:col-span-7">
          <Card title="Product Overview">
            <div className="flex flex-wrap gap-2">
              <Badge tone="gold">{product.category}</Badge>
              <Badge tone="slate">{product.collection}</Badge>
              <Badge tone="slate">{product.occasion}</Badge>
              {product.bisHallmarked && <Badge tone="green">BIS Hallmarked</Badge>}
              {product.isBestseller && <Badge tone="gold">Bestseller</Badge>}
              {product.isNew && <Badge tone="green">New Arrival</Badge>}
              {product.isFeatured && <Badge tone="gold">Featured</Badge>}
            </div>

            <p className="mt-4 text-sm leading-6 text-ink">{product.description}</p>

            <dl className="mt-5 grid gap-3 border-t border-line pt-4 text-sm sm:grid-cols-2">
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">SKU</dt>
                <dd className="font-mono text-xs font-semibold text-primary-dark">{product.sku}</dd>
              </div>
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">BIS HUID</dt>
                <dd className="font-mono text-xs font-semibold">{product.huid}</dd>
              </div>
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">Gross / Net Weight</dt>
                <dd className="font-semibold">
                  {product.grossWeightGrams}g / {product.netWeightGrams}g
                </dd>
              </div>
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">Purity</dt>
                <dd className="font-semibold">{product.purityPercentage}%</dd>
              </div>
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">Size / Length</dt>
                <dd className="font-semibold">{product.sizeOrLength}</dd>
              </div>
              <div className="flex justify-between rounded-xl bg-canvas/70 px-3.5 py-2.5">
                <dt className="text-muted">Vault / Branch</dt>
                <dd className="font-semibold">{product.warehouse}</dd>
              </div>
            </dl>
          </Card>

          <div className="grid gap-5 md:grid-cols-2">
            <Card title="Bullion Price Composition" subtitle="Based on Lucknow live 24K benchmark">
              <dl className="space-y-2.5 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Est. Metal Value</dt>
                  <dd className="font-medium">{formatPrice(estMetalValue)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Making ({product.makingChargePercent}%)</dt>
                  <dd className="font-medium">{formatPrice(estMaking)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Stone Charges</dt>
                  <dd className="font-medium">{formatPrice(product.stoneCharges)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Est. GST ({product.gstPercent}%)</dt>
                  <dd className="font-medium">{formatPrice(estGst)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2.5 font-semibold text-primary-dark">
                  <dt>Catalogue Price</dt>
                  <dd>{formatPrice(product.price)}</dd>
                </div>
              </dl>
            </Card>

            <Card title="Specifications & Tags">
              <ul className="space-y-2 text-sm text-ink">
                {product.details.map((detail) => (
                  <li key={detail} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
              {product.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
                  {product.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-line bg-canvas px-2.5 py-0.5 text-xs text-muted">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
