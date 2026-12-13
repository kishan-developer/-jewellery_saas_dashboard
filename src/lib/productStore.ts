"use client";

import { useSyncExternalStore } from "react";
import { productSales } from "@/lib/analytics";
import { branchesData, stockRecords } from "@/lib/dashboardData";
import initialGoldRates from "@store/data/gold-rates.json";
import {
  calculateJewelleryPrice,
  type GoldRatesInput,
  inferCaratFromMetal,
} from "@store/lib/goldPricing";
import { getCategory } from "@store/lib/products";
import type { CategorySlug, Product } from "@store/lib/types";

export type ProductStatus = "Published" | "Draft" | "Out of Stock";

export type ManagedProduct = Product & {
  sku: string;
  huid: string;
  images: string[];
  grossWeightGrams: number;
  netWeightGrams: number;
  purityPercentage: number;
  makingChargePercent: number;
  stoneCharges: number;
  gstPercent: number;
  stockQty: number;
  reorderLevel: number;
  branch: string;
  warehouse: string;
  collection: string;
  occasion: string;
  sizeOrLength: string;
  bisHallmarked: boolean;
  isFeatured: boolean;
  status: ProductStatus;
  tags: string[];
  units: number;
  updatedAt: string;
};

const STORAGE_KEY = "dj-dashboard-products-v2";

const categoryDefaults: Record<CategorySlug, { collection: string; occasion: string; size: string }> = {
  rings: { collection: "Swarna", occasion: "Daily Wear", size: "Indian Size 14 (Adjustable)" },
  earrings: { collection: "Noor", occasion: "Festive", size: "Standard Drop / Stud" },
  necklaces: { collection: "Swarna", occasion: "Wedding & Bridal", size: "Length 42–45 cm" },
  pendants: { collection: "Everyday Gold", occasion: "Gifting", size: "18 in Chain / Pendant" },
  bangles: { collection: "Bridal Heritage", occasion: "Wedding & Bridal", size: "Indian Size 2-4 / 2-6" },
  bracelets: { collection: "Swarna", occasion: "Gifting", size: "Inner Diameter 58 mm / 17.5 cm" },
  chains: { collection: "Everyday Gold", occasion: "Daily Wear", size: "20–22 in" },
  mangalsutra: { collection: "Bridal Heritage", occasion: "Wedding & Bridal", size: "16–18 in" },
  "nose-pins": { collection: "Noor", occasion: "Daily Wear", size: "Standard Screw" },
  anklets: { collection: "Festive Edition", occasion: "Festive", size: "10.0 in (Pair)" },
  "bridal-sets": { collection: "Bridal Heritage", occasion: "Wedding & Bridal", size: "Adjustable Bridal Set" },
  solitaires: { collection: "Swarna", occasion: "Wedding & Bridal", size: "GIA / IGI Certified" },
  gemstones: { collection: "Festive Edition", occasion: "Festive", size: "IGI Lab Certified" },
  coins: { collection: "Festive Edition", occasion: "Gifting", size: "Tamper-Proof Assay Card" },
  artifacts: { collection: "Festive Edition", occasion: "Gifting", size: "Velvet Presentation Box" },
};

const purityFromMetal = (metal: string) => {
  if (metal.includes("24K")) return 99.9;
  if (metal.includes("22K")) return 91.6;
  if (metal.includes("18K")) return 75.0;
  if (metal.includes("14K")) return 58.5;
  return 99.9;
};

export const defaultManagedProducts: ManagedProduct[] = productSales.map(({ product, units }, index) => {
  const stock = stockRecords.find((r) => r.productName === product.name);
  const categoryImg = getCategory(product.category)?.image;
  const primaryImg = product.image ?? categoryImg ?? "/categorys/Ring.jpeg";
  const secondaryImgs = [categoryImg, "/categorys/Necklaces.jpeg", "/categorys/Earrings.jpeg"]
    .filter((img): img is string => Boolean(img) && img !== primaryImg)
    .slice(0, 1);

  const defaults = categoryDefaults[product.category];
  const netWt = product.weightGrams ?? stock?.netWeightGrams ?? 5.2;
  const carat = product.carat ?? inferCaratFromMetal(product.metal);
  const makingPct = product.makingChargePercent ?? 12;
  const { totalPrice } = calculateJewelleryPrice({
    carat,
    weightGrams: netWt,
    rates: initialGoldRates,
    makingChargePercent: makingPct,
    stoneCharges: 0,
    gstPercent: 3,
  });
  const compareAtPrice =
    product.compareAtPrice && product.compareAtPrice > product.price && product.price > 0
      ? Math.round(totalPrice * (product.compareAtPrice / product.price))
      : undefined;

  return {
    ...product,
    price: totalPrice,
    compareAtPrice,
    carat: carat as 24 | 22 | 18 | 14,
    weightGrams: netWt,
    image: primaryImg,
    images: [primaryImg, ...secondaryImgs],
    sku: stock?.sku ?? `DJ-${product.category.slice(0, 3).toUpperCase()}-${101 + index}`,
    huid: `HUID${String(84210 + index * 37).slice(0, 6)}`,
    grossWeightGrams: Number((netWt + 0.35).toFixed(2)),
    netWeightGrams: netWt,
    purityPercentage: purityFromMetal(product.metal),
    makingChargePercent: makingPct,
    stoneCharges: 0,
    gstPercent: 3,
    stockQty: stock?.quantity ?? 5,
    reorderLevel: stock?.reorderLevel ?? 3,
    branch: stock?.branch ?? branchesData[0].name,
    warehouse: stock?.warehouse ?? "Hazratganj Main Vault",
    collection: defaults.collection,
    occasion: defaults.occasion,
    sizeOrLength: defaults.size,
    bisHallmarked: true,
    isFeatured: Boolean(product.isBestseller),
    status: (stock?.quantity ?? 5) > 0 ? "Published" : "Out of Stock",
    tags: [product.metal.split(" ")[0], product.category, product.isBestseller ? "Bestseller" : "Handcrafted"],
    units,
    updatedAt: "2026-12-01",
  };
});

export const categoryOptions: { slug: CategorySlug; label: string }[] = [
  { slug: "rings", label: "Rings" },
  { slug: "earrings", label: "Earrings" },
  { slug: "necklaces", label: "Necklaces" },
  { slug: "pendants", label: "Pendants" },
  { slug: "bangles", label: "Bangles" },
  { slug: "bracelets", label: "Bracelets" },
  { slug: "chains", label: "Chains" },
  { slug: "mangalsutra", label: "Mangalsutra" },
  { slug: "nose-pins", label: "Nose Pins" },
  { slug: "anklets", label: "Anklets" },
  { slug: "bridal-sets", label: "Bridal & Sets" },
  { slug: "solitaires", label: "Solitaires" },
  { slug: "gemstones", label: "Gemstones" },
  { slug: "coins", label: "Coins & Bars" },
  { slug: "artifacts", label: "Silver Artifacts" },
];

export const metalPresets = [
  "22K Yellow Gold",
  "18K Rose Gold",
  "18K Yellow Gold",
  "18K White Gold & Natural Diamond",
  "24K Yellow Gold",
  "999 Fine Silver",
  "925 Sterling Silver",
  "950 Pure Platinum",
  "22K Yellow Gold & Natural Gemstone",
];
export const collectionOptions = ["Swarna", "Noor", "Bridal Heritage", "Everyday Gold", "Festive Edition"];
export const occasionOptions = ["Daily Wear", "Wedding & Bridal", "Festive", "Gifting", "Office & Minimal"];

export const imageGalleryPresets = [
  { label: "Bestseller 1", src: "/P1.jpeg" },
  { label: "Bestseller 2", src: "/P2.jpeg" },
  { label: "Bestseller 3", src: "/P3.jpeg" },
  { label: "Bestseller 4", src: "/P4.jpeg" },
  { label: "Ring", src: "/categorys/Ring.jpeg" },
  { label: "Necklace", src: "/categorys/Necklaces.jpeg" },
  { label: "Earrings", src: "/categorys/Earrings.jpeg" },
  { label: "Earrings 2", src: "/categorys/Earrings_2_2.jpeg" },
  { label: "Jhumkas", src: "/categorys/Earrings_3.jpeg" },
  { label: "Bracelets", src: "/categorys/Bracelets.jpeg" },
];

export const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: ManagedProduct[] = defaultManagedProducts;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): ManagedProduct[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as ManagedProduct[];
      if (Array.isArray(parsed)) {
        cachedSnapshot = parsed;
        return cachedSnapshot;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  cachedSnapshot = defaultManagedProducts;
  return cachedSnapshot;
}

const getServerSnapshot = () => defaultManagedProducts;

export function useManagedProducts() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function persist(next: ManagedProduct[] | null) {
  try {
    if (next === null) {
      window.localStorage.removeItem(STORAGE_KEY);
      cachedRaw = null;
      cachedSnapshot = defaultManagedProducts;
    } else {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedSnapshot = next;
    }
  } catch {
    // Ignore storage write errors
  }
  listeners.forEach((listener) => listener());
}

export function createManagedProduct(product: ManagedProduct) {
  const current = getSnapshot();
  persist([product, ...current]);
}

export function updateManagedProduct(id: string, updated: ManagedProduct) {
  const current = getSnapshot();
  persist(current.map((item) => (item.id === id ? updated : item)));
}

export function deleteManagedProduct(id: string) {
  const current = getSnapshot();
  persist(current.filter((item) => item.id !== id));
}

export function resetManagedProducts() {
  persist(null);
}

export function previewRepricedProduct(product: ManagedProduct, rates: GoldRatesInput) {
  const carat = product.carat ?? inferCaratFromMetal(product.metal, product.purityPercentage);
  const { totalPrice, metalValue, makingCharges, gst } = calculateJewelleryPrice({
    carat,
    weightGrams: product.netWeightGrams,
    rates,
    makingChargePercent: product.makingChargePercent,
    stoneCharges: product.stoneCharges,
    gstPercent: product.gstPercent,
  });

  let compareAtPrice = product.compareAtPrice;
  if (product.compareAtPrice && product.compareAtPrice > product.price && product.price > 0) {
    compareAtPrice = Math.round(totalPrice * (product.compareAtPrice / product.price));
  }

  return {
    carat,
    metalValue,
    makingCharges,
    gst,
    newPrice: totalPrice,
    newCompareAtPrice: compareAtPrice,
    diff: totalPrice - product.price,
  };
}

export function repriceAllManagedProducts(rates: GoldRatesInput): number {
  const current = getSnapshot();
  const updated = current.map((product) => {
    const calc = previewRepricedProduct(product, rates);
    return {
      ...product,
      price: calc.newPrice,
      compareAtPrice: calc.newCompareAtPrice,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
  });
  persist(updated);
  return updated.length;
}
