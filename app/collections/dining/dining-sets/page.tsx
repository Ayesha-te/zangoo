import type { Metadata } from "next";
import CollectionProductPage from "../../[slug]/[product]/page";

export const metadata: Metadata = {
  title: "Dining Sets | Dining Tables and Chairs | OrthoBedroom",
  description: "Explore dining table and chair sets, from compact 2-seater and folding sets to round, extending and 6-seater dining sets in wood, ceramic, glass and marble-effect finishes.",
};

export default function DiningSetsPage() {
  return <CollectionProductPage params={Promise.resolve({ slug: "dining", product: "dining-sets" })} />;
}
