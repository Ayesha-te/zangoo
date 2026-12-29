// Dining sets: the small per-product index (names, photo, listing facts) used by the menu, listing and rails.
// The full page text is in diningProducts.ts (server only), so it stays out of the browser bundle.
import cards from "./diningCards.json";

export type DiningCard = {
  slug: string;
  name: string;
  shortName: string;
  image: string;
  imageAlt: string;
  /** Seats (filter): 4 and 6 for a set sold in both sizes; empty when the document doesn't say. */
  seats: number[];
  shape: "Round" | "Rectangular" | null;
  tabletop: string | null;
  spaceSaving: "Extending" | "Folding & Drop Leaf" | null;
  /** Card lines: size and main material, from the specification list. */
  cardSize: string;
  cardMaterial: string;
};

export const diningCards = cards as DiningCard[];

export const DINING_SETS_HREF = "/collections/dining/dining-sets/";

export const diningProductHref = (slug: string) => `${DINING_SETS_HREF}${slug}/`;

/** "4 or 6 seater", "2 seater", or null. */
export function seatsLabel(seats: number[]) {
  return seats.length ? `${seats.join(" or ")} seater` : null;
}

export function diningEnquiryHref(product: Pick<DiningCard, "shortName">) {
  return `https://wa.me/447830376489?text=${encodeURIComponent(`Hello OrthoBedroom, I'm interested in the ${product.shortName}.`)}`;
}
