import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DiningBlocks } from "@/app/components/dining/DiningBlocks";
import { DiningAccordion, DiningGallery, DiningRail } from "@/app/components/dining/DiningProductParts";
import { ProductFaq } from "@/app/components/site/ProductFaq";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import { QuickFacts } from "@/app/product-page-wireframe/PocketSprungLayout";
import { DINING_SETS_HREF, diningEnquiryHref, diningProductHref, diningProducts, getDiningProduct, toDiningCard } from "@/app/data/diningProducts";
import wireframe from "@/app/product-page-wireframe/productPageWireframe.module.css";
import styles from "@/app/components/dining/dining.module.css";

type DiningProductPageProps = {
  params: Promise<{ item: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return diningProducts.map((product) => ({ item: product.slug }));
}

export async function generateMetadata({ params }: DiningProductPageProps): Promise<Metadata> {
  const { item } = await params;
  const product = getDiningProduct(item);
  if (!product) return { title: "Dining Set | OrthoBedroom" };
  return {
    title: `${product.name} | OrthoBedroom`,
    description: product.short[0],
    alternates: { canonical: diningProductHref(product.slug) },
  };
}

/** Tick-list under the name: the first specification lines that describe the set (not "Suitable For" etc.). */
function quickFactsFor(specs: Array<{ label: string; value: string }>) {
  const wanted = /seating|set includes|table shape|diameter|dimensions|table length|tabletop material|material|colour/i;
  return specs
    .filter((spec) => wanted.test(spec.label) && !/chair dimensions|leg/i.test(spec.label))
    .slice(0, 4)
    .map((spec) => `${spec.label}: ${spec.value}`);
}

export default async function DiningProductPage({ params }: DiningProductPageProps) {
  const { item } = await params;
  const product = getDiningProduct(item);
  if (!product) notFound();

  const related = diningProducts.filter((other) => other.slug !== product.slug).map(toDiningCard);
  const accordion = [
    { title: "Description", content: <DiningBlocks blocks={product.full} /> },
    product.benefits.length ? { title: "Features & Benefits", content: <DiningBlocks blocks={product.benefits} /> } : null,
    product.dimensions.length ? { title: "Dimensions & Size Guide", content: <DiningBlocks blocks={product.dimensions} /> } : null,
    product.care.length ? { title: "Care & Maintenance", content: <DiningBlocks blocks={product.care} /> } : null,
    {
      title: "Product Specification",
      content: (
        <dl className={styles.specList}>
          {product.specs.map((spec) => (
            <div key={`${spec.label}-${spec.value}`}>
              <dt>{spec.label}</dt>
              <dd>{spec.value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
  ].filter((entry): entry is { title: string; content: React.JSX.Element } => Boolean(entry));

  const whyTitle = (product.whyTitle || "Why Choose This Product?").replace(/this product/i, `the ${product.shortName}`);
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short.join(" "),
    image: product.image,
    brand: { "@type": "Brand", name: "OrthoBedroom" },
    category: "Dining Sets",
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: product.faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })),
  };

  return (
    <>
      <SiteHeader />
      <Breadcrumbs
        items={[
          { label: "Collections", href: "/collections/" },
          { label: "Dining", href: "/collections/dining/" },
          { label: "Dining Sets", href: DINING_SETS_HREF },
          { label: product.shortName },
        ]}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      {product.faqs.length ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} /> : null}
      <main className={`${wireframe.page} ${styles.diningPage}`}>
        <div className={wireframe.wrap}>
          <section className={wireframe.topGrid} aria-labelledby="dining-title">
            <div className={wireframe.leftColumn}>
              <DiningGallery src={product.image} alt={product.imageAlt} />

              {product.love.length ? (
                <section className={`${wireframe.loveSection} ${styles.love}`} aria-labelledby="love-title">
                  <h2 id="love-title">
                    <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#3aa655" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a9 9 0 1 1-5.3-8.2M21 4 12 13l-3-3" />
                    </svg>
                    Features you&rsquo;ll love
                  </h2>
                  <ul className={styles.loveList}>
                    {product.love.map((card) => (
                      <li key={card.title + card.text}>
                        {card.title ? <strong>{card.title}</strong> : null}
                        <span>{card.text}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              <DiningAccordion items={accordion} />
            </div>

            <div className={wireframe.rightColumn}>
              <article className={`${wireframe.summaryCard} ${wireframe.pocketTop}`} aria-label="Product availability">
                <h1 id="dining-title">{product.name}</h1>
                <QuickFacts facts={quickFactsFor(product.specs)} />
                <div className={wireframe.comingSoon}>
                  <span className={wireframe.comingSoonBadge}>Coming soon</span>
                  <strong>Price coming soon</strong>
                  <p>This dining set will be available to order shortly. Message us on WhatsApp for prices, colours and availability.</p>
                  <a className={wireframe.addButton} href={diningEnquiryHref(product)} target="_blank" rel="noopener noreferrer">
                    Ask about {product.shortName} on WhatsApp
                  </a>
                </div>
                {product.short.map((paragraph) => (
                  <p className={wireframe.pocketIntro} key={paragraph}>{paragraph}</p>
                ))}
              </article>
            </div>
          </section>

          {product.why.length ? (
            <section className={wireframe.textInsert} aria-labelledby="why-title">
              <div className={`${wireframe.textInsertCopy} ${styles.why}`}>
                <h2 id="why-title">{whyTitle}</h2>
                <DiningBlocks blocks={product.why} />
              </div>
            </section>
          ) : null}

          {product.faqs.length ? (
            <section className={`${wireframe.faq} ${styles.faq}`} aria-labelledby="faq-title">
              <div className={wireframe.faqHeader}>
                <h2 id="faq-title">Frequently Asked Questions</h2>
                <p>Answers to common questions about the {product.shortName}.</p>
                <Link className={wireframe.faqHeaderLink} href="/faq/"><span style={{ textTransform: "none" }}>View all FAQs</span></Link>
              </div>
              <ProductFaq faqs={product.faqs} />
            </section>
          ) : null}

          <DiningRail title="More Dining Sets" products={related} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
