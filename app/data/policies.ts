// Delivery and returns: the full policies are the client's approved pages (app/delivery/page.tsx and
// app/returns/page.tsx, copy supplied 28/11/2026). Product pages show the short summary below, taken from those
// pages' wording, with links to them. Keep both in step when the policies change.

import type { MattressProduct } from "./mattressProducts";

export const CONTACT_EMAIL = "info@tqpl.co.uk";
export const WHATSAPP_LINK = "https://wa.me/447830376489";

/** Where a product can be delivered. Set per product in WooCommerce with a "Delivery area" attribute ("Greater London only" / "UK"). */
export type DeliveryArea = "london" | "uk";

export const DELIVERY_AREA_LABEL: Record<DeliveryArea, { short: string; long: string }> = {
  london: { short: "Greater London only", long: "Free standard doorstep delivery across Greater London." },
  uk: { short: "UK delivery available", long: "This mattress can be delivered across the UK mainland." },
};

/** Default: Greater London (client, 25/11/2026: every current mattress is delivered free within Greater London only). */
export function deliveryAreaOf(product: Pick<MattressProduct, "deliveryArea">): DeliveryArea {
  return product.deliveryArea ?? "london";
}

/** Short points for product pages (the full text lives on /delivery/ and /returns/). */
export function productDeliverySummary(product: Pick<MattressProduct, "deliveryArea">) {
  const area = deliveryAreaOf(product);
  return [
    {
      title: area === "london" ? "Free delivery in Greater London" : "Free delivery",
      text: `${DELIVERY_AREA_LABEL[area].long} Delivered within 14 working days of placing your order. Doorstep delivery only; room-of-choice delivery is not included.`,
    },
    {
      title: "30-day money-back guarantee",
      text: "For unused mattresses that remain sealed in their original packaging. Customers arrange and pay for return delivery on change-of-mind returns. Your statutory rights are not affected.",
    },
  ];
}
