// Dining sets (client content, 29/12/2026): one document and one photo per product, in Google Drive
// "OrthoBedroom - Dining Sets". The page text in diningContent.json comes from those documents as written; the
// listing facts (seats, shape, tabletop) are taken from each document's specification list.
// No prices yet, so every dining set shows "Price coming soon" with a WhatsApp enquiry instead of the basket.
// Server only (the text is large): browser code uses diningCards.ts.
import content from "./diningContent.json";
import type { DiningCard } from "./diningCards";

export { DINING_SETS_HREF, diningEnquiryHref, diningProductHref, seatsLabel, type DiningCard } from "./diningCards";

/** A piece of document text: headings, paragraphs (with **bold**), bullet lists and tables. */
export type DiningBlock =
  | { t: "h"; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "table"; rows: string[][] };

export type DiningProduct = DiningCard & {
  specs: Array<{ label: string; value: string }>;
  /** Short product description (paragraphs). */
  short: string[];
  /** "Features You'll Love": title + text, or text only. */
  love: Array<{ title: string; text: string }>;
  full: DiningBlock[];
  benefits: DiningBlock[];
  dimensions: DiningBlock[];
  care: DiningBlock[];
  /** "Why Choose …?" heading as written ("Why Choose This Product?" in some documents). */
  whyTitle: string;
  why: DiningBlock[];
  faqs: Array<{ question: string; answer: string }>;
};

export const diningProducts = content as DiningProduct[];

export function getDiningProduct(slug: string) {
  return diningProducts.find((product) => product.slug === slug);
}

/** What the listing cards and rails need. */
export function toDiningCard(product: DiningProduct): DiningCard {
  const { slug, name, shortName, image, imageAlt, seats, shape, tabletop, spaceSaving, cardSize, cardMaterial } = product;
  return { slug, name, shortName, image, imageAlt, seats, shape, tabletop, spaceSaving, cardSize, cardMaterial };
}
