import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CollapsibleIntro } from "@/app/components/site/CollapsibleIntro";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import { diningCards } from "@/app/data/diningCards";
import { LIVE_COLLECTIONS, collectionCategories, collections } from "@/app/data/home";
import { getStoreCatalog } from "@/app/lib/woocommerce/catalog";
import { getSentencePreview } from "@/app/utils/collapsibleIntro";
import styles from "../collections.module.css";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return collections.map((collection) => ({
    slug: collection.slug,
  }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = collections.find((item) => item.slug === slug);

  return {
    title: collection ? `${collection.name} Collection | OrthoBedroom` : "Collection | OrthoBedroom",
    description: collection?.description,
  };
}

export default async function CollectionDetailPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = collections.find((item) => item.slug === slug);

  if (!collection) notFound();

  const isLive = LIVE_COLLECTIONS.includes(collection.name);
  const isBedroom = collection.slug === "bedroom";
  const isDining = collection.slug === "dining";
  const category = collectionCategories.find((item) => item.href === `/collections/${collection.slug}/`);
  const { products } = await getStoreCatalog();
  const intro = isDining
    ? `Explore our new Dining collection, starting with ${diningCards.length} dining table and chair sets: compact 2-seater and folding sets, round and extending tables, and 6-seater dining sets in wood, ceramic, glass and marble-effect finishes. Benches, dining chairs and dining tables sold separately are coming soon.`
    : `Shop our bedroom collection online, starting with ${products.length} UK-made orthopaedic and pocket spring mattresses in medium to extra-firm feels. Choose from single, double and king sizes with free delivery within Greater London, while additional bedroom collections including beds and bedside tables are coming soon.`;
  const introPreview = getSentencePreview(intro);

  return (
    <>
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Collections", href: "/collections/" }, { label: collection.name }]} />
      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="collection-title">
          <Link className={`${styles.categoryBackLink} ${styles.categoryForwardLink}`} href="/collections/">
            View All Collections
          </Link>
          <span>{collection.badge}</span>
          <h1 id="collection-title">{collection.name}</h1>
          {isBedroom ? (
            <div className={styles.categoryImageBanner} aria-label="Bedroom collection image">
              <img
                src="/bedroom category banner.webp"
                alt="Bedroom collection with mattresses and bedroom furniture"
              />
            </div>
          ) : null}
          {isDining ? (
            <div className={styles.categoryImageBanner} aria-label="Dining collection image">
              <img src="/dining/rufford-extending-dining-set.webp" alt="Rufford solid wood extending dining table and four chairs in a warm dining room" />
            </div>
          ) : null}
          {introPreview.shouldCollapse ? (
            <CollapsibleIntro
              text={intro}
              classes={{
                collapsibleText: styles.collapsibleText,
                collapsiblePanel: styles.collapsiblePanel,
                collapsibleButton: styles.collapsibleButton,
                collapsiblePreview: styles.collapsiblePreview,
                collapsibleFull: styles.collapsibleFull,
              }}
            />
          ) : (
            <p>{intro}</p>
          )}
          <div className={styles.detailActions}>
            {isDining ? (
              <Link className={styles.primaryLink} href="/collections/dining/dining-sets/">
                Explore Dining Sets
              </Link>
            ) : (
              <Link className={styles.primaryLink} href="/contact/">
                {isLive ? "Enquire About Mattress Sale" : "Join Launch List"}
              </Link>
            )}
          </div>
        </section>

        {category ? (
          <section className={styles.grid} aria-label={`${collection.name} subcategories`}>
            {category.groups.map((group) => {
              const isMattresses = group.href === "/collections/bedroom/mattresses/";
              const isDiningSets = group.href === "/collections/dining/dining-sets/";

              return (
                <article className={styles.card} key={group.label}>
                  <div className={styles.cardTop}>
                    {isMattresses ? (
                      <>
                        <Link className={styles.liveBadge} href={group.href}>Mattress Sale</Link>
                        <strong><Link className={styles.titleLink} href={group.href}>{group.label}</Link></strong>
                      </>
                    ) : isDiningSets ? (
                      <>
                        <Link className={styles.liveBadge} href={group.href}>New In</Link>
                        <strong><Link className={styles.titleLink} href={group.href}>{group.label}</Link></strong>
                      </>
                    ) : (
                      <>
                        <span className={styles.badge}>Coming Soon</span>
                        <strong>{group.label}</strong>
                      </>
                    )}
                    <p>
                      {isMattresses
                        ? `Shop ${products.length} UK-made orthopaedic and pocket spring mattresses in medium to extra-firm feels, available in single, double and king sizes.`
                        : isDiningSets
                          ? `Explore ${diningCards.length} dining table and chair sets, from 2-seater and folding sets to round, extending and 6-seater designs.`
                          : `${group.label} products are being prepared for launch.`}
                    </p>
                  </div>
                  {isDiningSets ? <div className={styles.cardBottom}><span>{diningCards.length} dining sets</span><Link href={group.href} aria-label={`View ${group.label} in ${collection.name}`}>Explore Dining Sets</Link></div> : null}
                  {isMattresses ? <div className={styles.cardBottom}><span>{products.length} products live</span><Link href={group.href} aria-label={`View ${group.label} in ${collection.name}`}>Explore Mattresses</Link></div> : null}
                </article>
              );
            })}
          </section>
        ) : null}

      </main>
      <SiteFooter />
    </>
  );
}
