import Link from "next/link";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { db, ensureTables } from "@/lib/db";
import { orders, orderItems } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { seedIfEmpty } from "@/lib/seed";
import { formatPKR, statusLabel } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({ params }: { params: { orderReference: string } }) {
  await ensureTables();
  await seedIfEmpty();
  const ref = params.orderReference.toUpperCase();
  let rows = await db.select().from(orders).where(eq(orders.trackingRef, ref));
  if (!rows.length) rows = await db.select().from(orders).where(eq(orders.orderNumber, ref));
  const order = rows[0];
  const items = order ? await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)) : [];
  return (
    <div className="mx-auto max-w-2xl px-4 pt-6">
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm border border-gray-100">
        <CheckCircle2 className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-4 text-2xl font-black text-brand-ink">Order Placed!</h1>
        <p className="mt-1 text-sm text-gray-500">Thank you! Your order is confirmed. Delivery is FREE.</p>
        {order && (
          <div className="mx-auto mt-5 max-w-sm rounded-2xl bg-gray-50 p-4 text-left">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Order No.</span><span className="font-black">{order.orderNumber}</span></div>
            <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Tracking Ref.</span><span className="font-bold">{order.trackingRef}</span></div>
            <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Status</span><span className="font-bold text-brand-red">{statusLabel(order.status)}</span></div>
            <div className="mt-3 border-t border-dashed border-gray-200 pt-3">
              {items.map(it => (
                <div key={it.id} className="flex justify-between text-sm"><span>{it.quantity} × {it.productName}{it.sizeName ? ` (${it.sizeName})` : ""}</span><span>{formatPKR(it.totalPaisa)}</span></div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-sm"><span>Delivery</span><span className="font-black text-green-600">FREE</span></div>
            <div className="mt-1 flex justify-between font-black"><span>Total</span><span>{formatPKR(order.totalPaisa)}</span></div>
          </div>
        )}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link href={`/track?ref=${ref}`} className="flex items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white"><PackageSearch className="h-5 w-5" /> Track My Order</Link>
          <Link href="/menu" className="rounded-full border border-gray-200 px-6 py-3 text-sm font-bold">Order More</Link>
        </div>
        <div className="mt-4"><WhatsAppButton label="Contact Us on WhatsApp" message={`Assalam-o-Alaikum Zupi! My order reference is ${ref}.`} /></div>
        <p className="mt-4 text-xs text-gray-400">Save your tracking reference to check your order status anytime.</p>
      </div>
    </div>
  );
}
