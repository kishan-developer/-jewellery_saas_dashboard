"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge, Card, PageHeader } from "@/components/ui";
import { isAuthenticated, resolveMediaUrl, uploadsApi } from "@/lib/apiClient";
import { branchesData } from "@/lib/dashboardData";
import { formatPercent, formatPrice } from "@/lib/format";
import {
  categoryOptions,
  collectionOptions,
  createManagedProduct,
  deleteManagedProduct,
  imageGalleryPresets,
  type ManagedProduct,
  metalPresets,
  occasionOptions,
  type ProductStatus,
  toSlug,
  updateManagedProduct,
  useManagedProducts,
} from "@/lib/productStore";
import initialGoldRates from "@store/data/gold-rates.json";
import { calculateJewelleryPrice, type GoldRatesInput, inferCaratFromMetal } from "@store/lib/goldPricing";
import type { CategorySlug } from "@store/lib/types";

type FormValues = {
  name: string;
  slug: string;
  sku: string;
  huid: string;
  category: CategorySlug;
  collection: string;
  occasion: string;
  metal: string;
  purityPercentage: string;
  grossWeightGrams: string;
  netWeightGrams: string;
  sizeOrLength: string;
  price: string;
  compareAtPrice: string;
  makingChargePercent: string;
  stoneCharges: string;
  gstPercent: string;
  stockQty: string;
  reorderLevel: string;
  branch: string;
  warehouse: string;
  status: ProductStatus;
  description: string;
  details: string[];
  tagsText: string;
  images: string[];
  bisHallmarked: boolean;
  isNew: boolean;
  isBestseller: boolean;
  isFeatured: boolean;
};

function makeInitialValues(existing?: ManagedProduct, nextIndex = 13): FormValues {
  if (existing) {
    return {
      name: existing.name,
      slug: existing.slug,
      sku: existing.sku,
      huid: existing.huid,
      category: existing.category,
      collection: existing.collection,
      occasion: existing.occasion,
      metal: existing.metal,
      purityPercentage: String(existing.purityPercentage),
      grossWeightGrams: String(existing.grossWeightGrams),
      netWeightGrams: String(existing.netWeightGrams),
      sizeOrLength: existing.sizeOrLength,
      price: String(existing.price),
      compareAtPrice: existing.compareAtPrice ? String(existing.compareAtPrice) : "",
      makingChargePercent: String(existing.makingChargePercent),
      stoneCharges: String(existing.stoneCharges),
      gstPercent: String(existing.gstPercent),
      stockQty: String(existing.stockQty),
      reorderLevel: String(existing.reorderLevel),
      branch: existing.branch,
      warehouse: existing.warehouse,
      status: existing.status,
      description: existing.description,
      details: existing.details.length ? [...existing.details] : ["BIS hallmarked"],
      tagsText: existing.tags.join(", "),
      images: existing.images.length ? [...existing.images] : existing.image ? [existing.image] : [],
      bisHallmarked: existing.bisHallmarked,
      isNew: Boolean(existing.isNew),
      isBestseller: Boolean(existing.isBestseller),
      isFeatured: existing.isFeatured,
    };
  }

  return {
    name: "",
    slug: "",
    sku: `DJ-RIN-${100 + nextIndex}`,
    huid: `HUID${String(91000 + nextIndex * 29).slice(0, 6)}`,
    category: "rings",
    collection: "Swarna",
    occasion: "Daily Wear",
    metal: "22K Yellow Gold",
    purityPercentage: "91.6",
    grossWeightGrams: "5.5",
    netWeightGrams: "5.2",
    sizeOrLength: "Indian Size 14",
    price: "68500",
    compareAtPrice: "74000",
    makingChargePercent: "12",
    stoneCharges: "0",
    gstPercent: "3",
    stockQty: "5",
    reorderLevel: "3",
    branch: branchesData[0].name,
    warehouse: "Hazratganj Main Vault",
    status: "Published",
    description: "",
    details: ["Net gold weight 5.2 g", "Comfort-fit handcrafted finish", "BIS 916 HUID hallmarked"],
    tagsText: "22K, Gold, Hallmarked",
    images: ["/P1.jpeg"],
    bisHallmarked: true,
    isNew: true,
    isBestseller: false,
    isFeatured: false,
  };
}

const inputCls =
  "mt-1.5 h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm text-ink outline-none transition-colors focus:border-primary focus:bg-white";
const labelCls = "block text-xs font-medium tracking-wide text-muted uppercase";

function ProductEditorForm({
  mode,
  existing,
  nextIndex,
}: {
  mode: "create" | "edit";
  existing?: ManagedProduct;
  nextIndex: number;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormValues>(() => makeInitialValues(existing, nextIndex));
  const [slugTouched, setSlugTouched] = useState(Boolean(existing));
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [newSpecInput, setNewSpecInput] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [liveRates, setLiveRates] = useState<GoldRatesInput>({
    gold24kPer10g: initialGoldRates.gold24kPer10g,
    gold18kPer10g: initialGoldRates.gold18kPer10g,
    gold14kPer10g: initialGoldRates.gold14kPer10g,
  });

  useEffect(() => {
    let active = true;
    fetch("/api/gold-rates", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GoldRatesInput | null) => {
        if (active && data?.gold24kPer10g) setLiveRates(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const netWt = Number(form.netWeightGrams) || 0;
  const purity = Number(form.purityPercentage) || 91.6;
  const makingPct = Number(form.makingChargePercent) || 0;
  const stoneAmt = Number(form.stoneCharges) || 0;
  const gstPct = Number(form.gstPercent) || 3;
  const derivedCarat = inferCaratFromMetal(form.metal, purity);

  const {
    metalValue: estimatedMetalValue,
    makingCharges: estimatedMaking,
    gst: estimatedGst,
    totalPrice: estimatedTotal,
  } = calculateJewelleryPrice({
    carat: derivedCarat,
    weightGrams: netWt,
    rates: liveRates,
    makingChargePercent: makingPct,
    stoneCharges: stoneAmt,
    gstPercent: gstPct,
  });

  const sellingPrice = Math.round(Number(form.price) || 0);
  const mrpPrice = Math.round(Number(form.compareAtPrice) || 0);
  const discountRatio = mrpPrice > sellingPrice && sellingPrice > 0 ? 1 - sellingPrice / mrpPrice : 0;

  const applyCalculatedPrice = () => {
    setForm((prev) => ({ ...prev, price: String(estimatedTotal) }));
  };

  const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: slugTouched ? prev.slug : toSlug(value),
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;
    setUploadError(null);

    Array.from(files).forEach(async (file) => {
      if (!file.type.startsWith("image/")) {
        setUploadError("Only image files (JPG, PNG, WEBP) are supported.");
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        setUploadError("Please upload images smaller than 8 MB each.");
        return;
      }
      if (isAuthenticated()) {
        try {
          const uploaded = await uploadsApi.uploadFile(file, "products");
          const url = resolveMediaUrl(uploaded.url);
          setForm((prev) => ({
            ...prev,
            images: prev.images.includes(url) ? prev.images : [...prev.images, url],
          }));
          return;
        } catch {
          // Fall back to local FileReader preview
        }
      }
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result;
        if (typeof result === "string") {
          setForm((prev) => ({
            ...prev,
            images: prev.images.includes(result) ? prev.images : [...prev.images, result],
          }));
        }
      };
      reader.readAsDataURL(file);
    });
    event.target.value = "";
  };

  const addImageUrl = () => {
    const cleaned = imageUrlInput.trim();
    if (!cleaned) return;
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(cleaned) ? prev.images : [...prev.images, cleaned],
    }));
    setImageUrlInput("");
  };

  const togglePresetImage = (src: string) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.includes(src) ? prev.images.filter((i) => i !== src) : [...prev.images, src],
    }));
  };

  const setPrimaryImage = (idx: number) => {
    setForm((prev) => {
      const next = [...prev.images];
      const [picked] = next.splice(idx, 1);
      return { ...prev, images: [picked, ...next] };
    });
  };

  const moveImage = (idx: number, direction: -1 | 1) => {
    setForm((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev.images.length) return prev;
      const next = [...prev.images];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, images: next };
    });
  };

  const removeImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
  };

  const addSpecification = () => {
    const cleaned = newSpecInput.trim();
    if (!cleaned) return;
    setForm((prev) => ({ ...prev, details: [...prev.details, cleaned] }));
    setNewSpecInput("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName || sellingPrice <= 0) return;

    const cleanImages = form.images.length ? form.images : ["/categorys/Ring.jpeg"];
    const cleanDetails = form.details.map((d) => d.trim()).filter(Boolean);
    const cleanTags = form.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const metalLabel = form.metal.trim() || "24K Yellow Gold";
    const lowerMetal = metalLabel.toLowerCase();
    const derivedMetalType = lowerMetal.includes("diamond")
      ? "diamond"
      : lowerMetal.includes("silver")
        ? "silver"
        : lowerMetal.includes("platinum")
          ? "platinum"
          : lowerMetal.includes("gemstone") || lowerMetal.includes("emerald") || lowerMetal.includes("ruby")
            ? "gemstone"
            : "gold";
    const derivedPurity =
      derivedMetalType === "silver"
        ? lowerMetal.includes("999")
          ? "999 Fine Silver"
          : "925 Sterling"
        : derivedMetalType === "platinum"
          ? "950 Platinum"
          : (`${derivedCarat}K` as "24K" | "22K" | "18K" | "14K");

    const id = existing?.id ?? `p-${String(nextIndex).padStart(3, "0")}`;
    const payload: ManagedProduct = {
      id,
      slug: form.slug.trim() || toSlug(trimmedName) || id,
      name: trimmedName,
      category: form.category,
      vendorId: existing?.vendorId ?? "v-dhammawat",
      metal: metalLabel,
      metalType: existing?.metalType ?? derivedMetalType,
      purity: existing?.purity ?? derivedPurity,
      carat: derivedCarat as 24 | 22 | 18 | 14,
      weightGrams: netWt,
      price: sellingPrice,
      compareAtPrice: mrpPrice > sellingPrice ? mrpPrice : undefined,
      image: cleanImages[0],
      images: cleanImages,
      certification: existing?.certification ?? (form.bisHallmarked ? "BIS Hallmarked 916" : "Store Certified"),
      occasions: existing?.occasions ?? ["daily-wear"],
      collections: existing?.collections ?? ["daily-wear"],
      availability:
        form.status === "Out of Stock"
          ? "out-of-stock"
          : existing?.availability ?? "in-stock",
      deliveryDays: existing?.deliveryDays ?? "3–5 business days",
      returnPolicy: existing?.returnPolicy ?? "15-day hassle-free return & exchange",
      description: form.description.trim() || "Handcrafted BIS hallmarked jewellery by Dhammawat Jewellers.",
      details: cleanDetails.length ? cleanDetails : ["BIS hallmarked"],
      rating: existing?.rating ?? 5.0,
      reviewCount: existing?.reviewCount ?? 0,
      isNew: form.isNew,
      isBestseller: form.isBestseller,
      sku: form.sku.trim() || `DJ-${form.category.slice(0, 3).toUpperCase()}-${nextIndex}`,
      huid: form.huid.trim() || "HUID000000",
      grossWeightGrams: Number(form.grossWeightGrams) || netWt,
      netWeightGrams: netWt,
      purityPercentage: purity,
      makingChargePercent: makingPct,
      stoneCharges: stoneAmt,
      gstPercent: gstPct,
      stockQty: Math.max(0, Math.round(Number(form.stockQty) || 0)),
      reorderLevel: Math.max(0, Math.round(Number(form.reorderLevel) || 0)),
      branch: form.branch,
      warehouse: form.warehouse.trim() || "Hazratganj Main Vault",
      collection: form.collection,
      occasion: form.occasion,
      sizeOrLength: form.sizeOrLength.trim() || "Standard",
      bisHallmarked: form.bisHallmarked,
      isFeatured: form.isFeatured,
      status: form.status,
      tags: cleanTags,
      units: existing?.units ?? 0,
      updatedAt: "2026-12-01",
    };

    if (mode === "edit" && existing) {
      updateManagedProduct(existing.id, payload);
    } else {
      createManagedProduct(payload);
    }
    router.push(`/products/${payload.id}`);
  };

  const handleDelete = () => {
    if (!existing) return;
    deleteManagedProduct(existing.id);
    router.push("/products");
  };

  return (
    <form onSubmit={handleSubmit}>
      <PageHeader
        title={mode === "edit" ? `Edit · ${existing?.name}` : "Add New Product"}
        subtitle={
          mode === "edit"
            ? `Editing ${existing?.sku} · Changes apply immediately across your dashboard`
            : "Create a new jewellery design with multi-image gallery, bullion pricing & vault stock"
        }
        badge={mode === "edit" ? existing?.id : "New Design"}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={mode === "edit" && existing ? `/products/${existing.id}` : "/products"}
              className="rounded-xl border border-line bg-white px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:border-primary hover:text-ink"
            >
              ← Back
            </Link>
            <button
              type="submit"
              className="rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              {mode === "edit" ? "Save Changes" : "Publish Product"}
            </button>
          </div>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-12">
        {/* Left Main Workspace */}
        <div className="space-y-5 lg:col-span-8">
          {/* Basic Details */}
          <Card title="Basic Information" subtitle="Core product identity & storefront classification">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${labelCls} sm:col-span-2`}>
                Product Name *
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Royal Awadh 22K Gold Choker"
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                URL Slug
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm({ ...form, slug: e.target.value });
                  }}
                  placeholder="royal-awadh-22k-gold-choker"
                  className={`${inputCls} font-mono text-xs`}
                />
              </label>

              <label className={labelCls}>
                Category *
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as CategorySlug })}
                  className={`${inputCls} bg-white`}
                >
                  {categoryOptions.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelCls}>
                Collection
                <select
                  value={form.collection}
                  onChange={(e) => setForm({ ...form, collection: e.target.value })}
                  className={`${inputCls} bg-white`}
                >
                  {collectionOptions.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </select>
              </label>

              <label className={labelCls}>
                Occasion
                <select
                  value={form.occasion}
                  onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                  className={`${inputCls} bg-white`}
                >
                  {occasionOptions.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </label>

              <label className={`${labelCls} sm:col-span-2`}>
                Description
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Highlight gold craftsmanship, finish, wearability, and hallmarking..."
                  className="mt-1.5 w-full rounded-xl border border-line bg-canvas/50 p-3 text-sm text-ink outline-none focus:border-primary focus:bg-white"
                />
              </label>
            </div>
          </Card>

          {/* Multi-Image Gallery */}
          <Card
            title={`Product Images (${form.images.length})`}
            subtitle="Upload multiple photos from your computer, paste URLs, or pick from store gallery presets"
          >
            {/* Upload Dropzone */}
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/35 bg-canvas/60 px-4 py-6 text-center transition-colors hover:border-primary hover:bg-tint/40">
              <span className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-primary-dark">
                + Upload Multiple Images
              </span>
              <span className="mt-2 text-xs text-muted">
                Select one or more JPG, PNG, or WEBP files (max 2.5 MB each)
              </span>
              <input type="file" accept="image/*" multiple onChange={handleFileUpload} className="sr-only" />
            </label>

            {uploadError && <p className="mt-2 text-xs font-medium text-rose-600">{uploadError}</p>}

            {/* Add by URL / Path */}
            <div className="mt-4 flex flex-wrap gap-2">
              <input
                type="text"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addImageUrl();
                  }
                }}
                placeholder="Or paste image URL / path (e.g. /P1.jpeg or https://...)"
                className="h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 font-mono text-xs outline-none focus:border-primary focus:bg-white sm:min-w-60 sm:flex-1"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="h-10 rounded-xl border border-line bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary-dark"
              >
                + Add Image URL
              </button>
            </div>

            {/* Active Gallery Grid */}
            {form.images.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {form.images.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 48)}-${idx}`}
                    className={`overflow-hidden rounded-xl border bg-white ${
                      idx === 0 ? "border-primary ring-1 ring-primary/30" : "border-line"
                    }`}
                  >
                    <div className="relative aspect-square bg-canvas">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`Product preview ${idx + 1}`} className="h-full w-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 rounded-full bg-obsidian/85 px-2 py-0.5 text-[10px] font-semibold text-gold-light uppercase">
                          Primary
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1 border-t border-line p-1.5 text-[11px]">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          title="Move left"
                          className="rounded border border-line px-1.5 py-0.5 text-muted hover:text-ink disabled:opacity-30"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          title="Move right"
                          className="rounded border border-line px-1.5 py-0.5 text-muted hover:text-ink disabled:opacity-30"
                        >
                          →
                        </button>
                      </div>
                      <div className="flex gap-1">
                        {idx !== 0 && (
                          <button
                            type="button"
                            onClick={() => setPrimaryImage(idx)}
                            className="rounded bg-tint px-1.5 py-0.5 font-medium text-primary-dark hover:bg-primary hover:text-white"
                          >
                            Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          className="rounded bg-rose-50 px-1.5 py-0.5 font-medium text-rose-600 hover:bg-rose-100"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Store Gallery Presets */}
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-xs font-medium text-muted uppercase">Quick Add From Store Library</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {imageGalleryPresets.map((preset) => {
                  const selected = form.images.includes(preset.src);
                  return (
                    <button
                      key={preset.src}
                      type="button"
                      onClick={() => togglePresetImage(preset.src)}
                      className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs transition-colors ${
                        selected
                          ? "border-primary bg-tint font-semibold text-primary-dark"
                          : "border-line bg-white text-muted hover:border-primary/50 hover:text-ink"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={preset.src} alt="" className="h-5 w-5 rounded object-cover" />
                      <span>{preset.label}</span>
                      <span>{selected ? "✓" : "+"}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Metal, Purity, Weight & Hallmark */}
          <Card title="Bullion, Purity & Hallmark" subtitle="Exact gold weight, BIS HUID, and sizing metadata">
            <div className="grid gap-4 sm:grid-cols-3">
              <label className={labelCls}>
                Metal Type *
                <input
                  type="text"
                  list="adv-metal-presets"
                  required
                  value={form.metal}
                  onChange={(e) => setForm({ ...form, metal: e.target.value })}
                  className={inputCls}
                />
                <datalist id="adv-metal-presets">
                  {metalPresets.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
              </label>

              <label className={labelCls}>
                Purity (%)
                <select
                  value={form.purityPercentage}
                  onChange={(e) => setForm({ ...form, purityPercentage: e.target.value })}
                  className={`${inputCls} bg-white`}
                >
                  <option value="99.9">24K (99.9%)</option>
                  <option value="91.6">22K (91.6%)</option>
                  <option value="75">18K (75.0%)</option>
                  <option value="58.5">14K (58.5%)</option>
                </select>
              </label>

              <label className={labelCls}>
                Size / Length
                <input
                  type="text"
                  value={form.sizeOrLength}
                  onChange={(e) => setForm({ ...form, sizeOrLength: e.target.value })}
                  placeholder="e.g. 45 cm / Size 14"
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                Gross Weight (g)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.grossWeightGrams}
                  onChange={(e) => setForm({ ...form, grossWeightGrams: e.target.value })}
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                Net Metal Weight (g)
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.netWeightGrams}
                  onChange={(e) => setForm({ ...form, netWeightGrams: e.target.value })}
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                SKU Code
                <input
                  type="text"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className={`${inputCls} font-mono text-xs`}
                />
              </label>

              <label className={labelCls}>
                BIS HUID Code
                <input
                  type="text"
                  value={form.huid}
                  onChange={(e) => setForm({ ...form, huid: e.target.value })}
                  placeholder="6-character HUID"
                  className={`${inputCls} font-mono text-xs`}
                />
              </label>

              <div className="flex items-end pb-2 sm:col-span-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.bisHallmarked}
                    onChange={(e) => setForm({ ...form, bisHallmarked: e.target.checked })}
                    className="h-4 w-4 accent-primary"
                  />
                  BIS Hallmarked &amp; HUID Verified Piece
                </label>
              </div>
            </div>
          </Card>

          {/* Pricing & Live Bullion Calculator */}
          <Card
            title="Pricing & Bullion Calculator"
            subtitle={`Admin rates · 24K ${formatPrice(liveRates.gold24kPer10g)} · 18K ${formatPrice(liveRates.gold18kPer10g)} · 14K ${formatPrice(liveRates.gold14kPer10g)} /10g`}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <label className={labelCls}>
                Selling Price (₹) *
                <input
                  type="number"
                  required
                  min={100}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className={`${inputCls} font-semibold`}
                />
              </label>

              <label className={labelCls}>
                Compare-at / MRP (₹)
                <input
                  type="number"
                  min={0}
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                  placeholder="Optional MRP"
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                Making Charge (%)
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={form.makingChargePercent}
                  onChange={(e) => setForm({ ...form, makingChargePercent: e.target.value })}
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                Stone / Gem Charges (₹)
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={form.stoneCharges}
                  onChange={(e) => setForm({ ...form, stoneCharges: e.target.value })}
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                GST (%)
                <input
                  type="number"
                  min={0}
                  max={18}
                  step="0.5"
                  value={form.gstPercent}
                  onChange={(e) => setForm({ ...form, gstPercent: e.target.value })}
                  className={inputCls}
                />
              </label>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={applyCalculatedPrice}
                  className="h-10 w-full rounded-xl border border-primary/40 bg-tint px-3 text-xs font-semibold text-primary-dark transition-colors hover:bg-primary hover:text-white"
                >
                  Use Calculated ({formatPrice(estimatedTotal)})
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-line bg-canvas/70 p-3.5 text-xs sm:grid-cols-4">
              <div>
                <span className="text-muted">Metal Value</span>
                <p className="mt-0.5 font-semibold">{formatPrice(estimatedMetalValue)}</p>
              </div>
              <div>
                <span className="text-muted">Making ({makingPct}%)</span>
                <p className="mt-0.5 font-semibold">{formatPrice(estimatedMaking)}</p>
              </div>
              <div>
                <span className="text-muted">GST ({gstPct}%)</span>
                <p className="mt-0.5 font-semibold">{formatPrice(estimatedGst)}</p>
              </div>
              <div>
                <span className="text-muted">Suggested Total</span>
                <p className="mt-0.5 font-semibold text-primary-dark">{formatPrice(estimatedTotal)}</p>
              </div>
            </div>
          </Card>

          {/* Dynamic Specifications & Tags */}
          <Card title="Specifications & Tags" subtitle="Bullet points shown on the product detail page">
            <ul className="space-y-2">
              {form.details.map((spec, idx) => (
                <li key={`${spec}-${idx}`} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={spec}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        details: prev.details.map((item, i) => (i === idx ? e.target.value : item)),
                      }))
                    }
                    className="h-9 flex-1 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        details: prev.details.filter((_, i) => i !== idx),
                      }))
                    }
                    className="h-9 rounded-xl border border-line px-3 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={newSpecInput}
                onChange={(e) => setNewSpecInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSpecification();
                  }
                }}
                placeholder="Add specification (e.g. Lobster clasp closure)"
                className="h-9 flex-1 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={addSpecification}
                className="h-9 rounded-xl border border-line bg-tint px-4 text-xs font-semibold text-primary-dark hover:bg-primary hover:text-white"
              >
                + Add Spec
              </button>
            </div>

            <label className={`${labelCls} mt-5`}>
              Search Tags (comma separated)
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="22K, Bridal, Filigree, Lucknow"
                className={inputCls}
              />
            </label>
          </Card>
        </div>

        {/* Right Sticky Sidebar */}
        <div className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
          {/* Live Storefront Preview */}
          <Card title="Live Storefront Preview" subtitle="Primary image & badge display">
            <div className="overflow-hidden rounded-2xl border border-line bg-canvas">
              <div className="relative aspect-square bg-tint">
                {form.images[0] ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.images[0]} alt={form.name || "Product preview"} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-muted">No image selected</div>
                )}
                {(form.isNew || form.isBestseller) && (
                  <span className="absolute top-3 left-3 rounded bg-white/90 px-2 py-0.5 text-[10px] font-semibold tracking-widest uppercase">
                    {form.isNew ? "New" : "Bestseller"}
                  </span>
                )}
                {form.images.length > 1 && (
                  <span className="absolute right-3 bottom-3 rounded-full bg-obsidian/80 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    +{form.images.length - 1} more
                  </span>
                )}
              </div>
              <div className="bg-white p-3.5">
                <p className="truncate text-sm font-semibold">{form.name || "Untitled Jewellery Design"}</p>
                <p className="mt-0.5 text-xs text-muted">{form.metal || "22K Yellow Gold"}</p>
                <p className="mt-1.5 text-sm font-semibold text-primary-dark">
                  {sellingPrice > 0 ? formatPrice(sellingPrice) : "₹0"}
                  {discountRatio > 0 && (
                    <>
                      <span className="ml-2 text-xs font-normal text-muted line-through">{formatPrice(mrpPrice)}</span>
                      <span className="ml-1.5 text-xs font-semibold text-emerald-700">
                        {formatPercent(discountRatio, 0)} off
                      </span>
                    </>
                  )}
                </p>
              </div>
            </div>
          </Card>

          {/* Status & Merchandising */}
          <Card title="Status & Visibility">
            <label className={labelCls}>
              Publish Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}
                className={`${inputCls} bg-white`}
              >
                <option value="Published">Published (Visible on Store)</option>
                <option value="Draft">Draft (Hidden)</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </label>

            <div className="mt-4 space-y-2.5 text-sm">
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={form.isBestseller}
                  onChange={(e) => setForm({ ...form, isBestseller: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                Show in Bestsellers
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={form.isNew}
                  onChange={(e) => setForm({ ...form, isNew: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                Show in New Arrivals
              </label>
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                Feature in Collections
              </label>
            </div>
          </Card>

          {/* Inventory & Branch */}
          <Card title="Inventory & Branch">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={labelCls}>
                Vault Stock Qty
                <input
                  type="number"
                  min={0}
                  value={form.stockQty}
                  onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                  className={inputCls}
                />
              </label>
              <label className={labelCls}>
                Reorder Level
                <input
                  type="number"
                  min={0}
                  value={form.reorderLevel}
                  onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                  className={inputCls}
                />
              </label>
            </div>

            <label className={`${labelCls} mt-3`}>
              Assigned Branch
              <select
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className={`${inputCls} bg-white`}
              >
                {branchesData.map((branch) => (
                  <option key={branch.id} value={branch.name}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>

            <label className={`${labelCls} mt-3`}>
              Vault / Warehouse
              <input
                type="text"
                value={form.warehouse}
                onChange={(e) => setForm({ ...form, warehouse: e.target.value })}
                className={inputCls}
              />
            </label>
          </Card>

          {/* Danger Zone (Edit Mode) */}
          {mode === "edit" && existing && (
            <section className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5">
              <h2 className="text-sm font-semibold text-rose-800">Danger Zone</h2>
              <p className="mt-1 text-xs text-rose-700/80">
                Permanently remove <strong>{existing.name}</strong> ({existing.sku}) from the catalogue.
              </p>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="mt-4 w-full rounded-xl border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-600 hover:text-white"
                >
                  Delete Product
                </button>
              ) : (
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-ink"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Confirm Delete
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </form>
  );
}

export function NewProductPageView() {
  const products = useManagedProducts();
  return <ProductEditorForm mode="create" nextIndex={products.length + 1} />;
}

export function EditProductPageView({ id }: { id: string }) {
  const products = useManagedProducts();
  const product = products.find((p) => p.id === id);

  if (!product) {
    return (
      <section className="card max-w-xl">
        <Badge tone="amber">Not found</Badge>
        <h1 className="mt-3 text-xl font-semibold">Product not found</h1>
        <p className="mt-1 text-sm text-muted">This product may have been deleted or the ID is invalid.</p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark"
        >
          ← Back to Products
        </Link>
      </section>
    );
  }

  return <ProductEditorForm key={product.id} mode="edit" existing={product} nextIndex={products.length + 1} />;
}
