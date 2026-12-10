"use client";
import Link from "next/link";
import { Plus, Clock, Check } from "lucide-react";
import { ButtonSpinner } from "@/components/ui/spinner";
import { useState } from "react";
import { formatPKR, imgSrc } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";

export type ProductCardData = {
  id: number; name: string; slug: string; description: string | null; imageUrl: string | null;
  basePricePaisa: number; promoPricePaisa: number | null;
  isAvailable: number | null; isOutOfStock: number | null; isFeatured: number | null;
  sizes?: { id: number; name: string; pricePaisa: number }[];
};

export function ProductCard({ product, layout = "standard" }: { product: ProductCardData; layout?: string }) {
  const { add } = useCart();
  const router = useRouter();
  const [addState, setAddState] = useState<"idle" | "adding" | "done">("idle");
  const out = product.isOutOfStock === 1 || product.isAvailable === 0;
  const price = product.promoPricePaisa || product.basePricePaisa;
  const quickAdd = () => {
    if (out || addState !== "idle") return;
    if (product.sizes && product.sizes.length > 0) {
      window.dispatchEvent(new CustomEvent("zupi:navigate"));
      router.push(`/product/${product.slug}`); // client-side nav — instant, no white flash
      return;
    }
    setAddState("adding");
    add({ productId: product.id, dealId: null, name: product.name, image: product.imageUrl || "", sizeName: "", extras: [], unitPricePaisa: price, quantity: 1 });
    setTimeout(() => setAddState("done"), 150);
    setTimeout(() => setAddState("idle"), 1100);
  };
  const addBtn = addState === "done"
    ? <Check className="h-5 w-5" />
    : addState === "adding"
      ? <ButtonSpinner className="h-5 w-5" />
      : <Plus className="h-5 w-5" />;
  const img = imgSrc(product.imageUrl, 400);
  if (layout === "large") {
    return (
      <div className="group overflow-hidden rounded-3xl bg-white shadow-sm border border-gray-100">
        <Link href={`/product/${product.slug}`} className="block">
          <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" decoding="async" />
            {product.isFeatured === 1 && <span className="absolute left-3 top-3 rounded-full bg-brand-red px-2.5 py-1 text-[11px] font-bold text-white">FEATURED</span>}
            {out && <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-sm font-bold text-white">Out of Stock</span>}
          </div>
          <div className="p-4">
            <h3 className="font-bold text-brand-ink">{product.name}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-gray-500">{product.description}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-lg font-black text-brand-ink">{formatPKR(price)}</span>
              <span className="flex items-center gap-1 text-xs font-semibold text-green-600"><Clock className="h-3.5 w-3.5" /> 20-30 min</span>
            </div>
          </div>
        </Link>
        <div className="px-4 pb-4"><button onClick={quickAdd} disabled={out} className={`flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold text-white disabled:bg-gray-300 ${addState === "done" ? "bg-green-500" : "bg-brand-red"}`}>{addState === "done" ? <><Check className="h-4 w-4" /> Added!</> : addState === "adding" ? <><ButtonSpinner /> Adding…</> : "Add to Cart"}</button></div>
      </div>
    );
  }
  return (
    <div className="group overflow-hidden rounded-2xl bg-white shadow-sm border border-gray-100 flex flex-col">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-square overflow-hidden bg-gray-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={img} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" loading="lazy" decoding="async" />
          {product.isFeatured === 1 && <span className="absolute left-2 top-2 rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">FEATURED</span>}
          {out && <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-bold text-white">Out of Stock</span>}
          <span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-green-700">FREE DELIVERY</span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-3">
        <Link href={`/product/${product.slug}`}><h3 className="line-clamp-1 text-sm font-bold text-brand-ink">{product.name}</h3></Link>
        <p className="mt-0.5 line-clamp-2 flex-1 text-xs text-gray-500">{product.description}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-sm font-black text-brand-ink">{formatPKR(price)}</span>
          <button onClick={quickAdd} disabled={out} aria-label={`Add ${product.name} to cart`} className={`flex h-8 w-8 items-center justify-center rounded-full text-white shadow-md transition active:scale-90 disabled:bg-gray-300 ${addState === "done" ? "bg-green-500 shadow-green-200" : "bg-brand-red shadow-red-200"}`}>{addBtn}</button>
        </div>
      </div>
    </div>
  );
}
