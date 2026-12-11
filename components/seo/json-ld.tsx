/** JSON-LD structured data — rendered in server HTML, escaped per Next.js guidance. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://zupifastfood.vercel.app"
).replace(/\/$/, "");

export const BUSINESS = {
  name: "Zupi Fast Food",
  phone: "+92-336-7804302",
  phoneLocal: "0336 7804302",
  street: "Satellite Town, Commercial Market Area",
  city: "Rawalpindi",
  region: "Punjab",
  postalCode: "46000",
  country: "PK",
  latitude: 33.5946, // Satellite Town, Rawalpindi
  longitude: 73.0476,
  opens: "11:00",
  closes: "23:00",
};
