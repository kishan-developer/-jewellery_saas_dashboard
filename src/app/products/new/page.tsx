import type { Metadata } from "next";
import { NewProductPageView } from "@/components/ProductFormPage";

export const metadata: Metadata = { title: "Add Product" };

export default function NewProductPage() {
  return <NewProductPageView />;
}
