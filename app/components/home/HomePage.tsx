"use client";

import { subscribeToNewsletter, type WelcomeCode } from "@/app/lib/newsletter";
import { emailDomainAcceptsMail, emailError, emailSuggestion } from "@/app/lib/validation";
import { WelcomeCodeCard } from "@/app/components/site/WelcomeCodeCard";
import { ChangeEvent, FormEvent, type CSSProperties, type MouseEvent, type RefObject, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LIVE_COLLECTIONS, awards, blogPosts, collectionCategories, collections, faqs, reviews } from "@/app/data/home";
import { primaryButtonClasses, secondaryButtonClasses } from "@/app/components/site/buttonClasses";
import { SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import { AwardIcon, BlogVisual } from "./Illustrations";
import { CustomerReviews } from "@/app/components/reviews/CustomerReviews";
import { useCatalog } from "@/app/components/catalog/CatalogProvider";
import { getCardPricing, type MattressProduct } from "@/app/data/mattressProducts";

type HomepageBlogPost = {
  id: number | string;
  title: string;
  excerpt: string;
  meta: string;
  href: string;
  tag: string;
  className: string;
  visual: "dining-room" | "chair-trend" | "sustainable-room";
  imageUrl?: string;
  imageAlt?: string;
};

type HomepageReview = {
  label: string;
  date: string;
  title: string;
  body: string[];
  author: string;
  initial: string;
  photoClass: string;
  photo: "living-room" | "bedroom";
};

type WordPressRendered = {
  rendered?: string;
};

type WordPressMedia = {
  alt_text?: string;
  source_url?: string;
  media_details?: {
    sizes?: Record<string, { source_url?: string }>;
  };
};

type WordPressTerm = {
  name?: string;
  slug?: string;
};

type WordPressPost = {
  id: number;
  slug?: string;
  date?: string;
  link?: string;
  title?: WordPressRendered;
  excerpt?: WordPressRendered;
  _embedded?: {
    "wp:featuredmedia"?: WordPressMedia[];
    "wp:term"?: WordPressTerm[][];
  };
};

type WordPressReviewPost = {
  date?: string;
  modified?: string;
  content?: WordPressRendered;
};

type NewsletterErrors = {
  email?: string;
  firstName?: string;
  form?: string;
};

const emailPattern = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,24}$/i;
const namePattern = /^[A-Za-z][A-Za-z' -]{0,39}$/;
const whatsappHref = "https://wa.me/447830376489";
const remoteImages = {
  hero: "/Hero%20Image.webp",
  feature: "/classic%20ortho%20product%20images/classic/Classic%20Ortho%20Main.webp",
  collections: {
    "living-room": "/Coming%20soon%20card.webp",
    dining: "/dining/naples-oak-veneer-dining-set.webp",
    bedroom: "/Bedroom%20card.webp",
    lighting: "/Coming%20soon%20card.webp",
  },
  featured: [
    "/Coming%20soon%20card.webp",
    "/Coming%20soon%20card.webp",
    "https://images.unsplash.com/photo-1615874959474-d609969a20ed?auto=format&fit=crop&w=900&q=80",
  ],
  orthopaedicCard: "/Orthopaedic%20mattress%20card.webp",
  reviews: {
    "living-room": "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80",
    bedroom: "https://images.unsplash.com/photo-1616627561950-9f746e330187?auto=format&fit=crop&w=700&q=80",
  },
} as const;

function imageStyle(url: string) {
  return { backgroundImage: `url("${url}")` };
}

function normalizeSpaces(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function hasValidEmailParts(email: string) {
  const [localPart, domainPart] = email.split("@");

  if (!localPart || !domainPart || localPart.length > 64 || domainPart.length > 253) {
    return false;
  }

  if (localPart.startsWith(".") || localPart.endsWith(".") || localPart.includes("..")) {
    return false;
  }

  const domainLabels = domainPart.split(".");
  if (domainLabels.length < 2 || domainLabels.some((label) => !label)) {
    return false;
  }

  return domainLabels.every((label) => {
    return !label.startsWith("-") && !label.endsWith("-") && /^[a-z0-9-]+$/i.test(label);
  });
}

function validateNewsletter(emailValue: string, firstNameValue: string, websiteValue: string): NewsletterErrors {
  const email = emailValue.trim().toLowerCase();
  const firstName = normalizeSpaces(firstNameValue);
  const errors: NewsletterErrors = {};

  if (websiteValue.trim()) {
    errors.form = "We could not process this request. Please try again.";
  }

  if (!email) {
    errors.email = "Email address is required.";
  } else if (email.length > 80) {
    errors.email = "Email address must be 80 characters or fewer.";
  } else if (!emailPattern.test(email) || !hasValidEmailParts(email) || emailError(email)) {
    const suggestion = emailSuggestion(email);
    errors.email = suggestion ? `Please check your email address. Did you mean ${suggestion}?` : "Enter a valid email address, for example name@example.com.";
  }

  if (firstName && !namePattern.test(firstName)) {
    errors.firstName = "Use letters, spaces, apostrophes, or hyphens only. Max 40 characters.";
  }

  return errors;
}

function decodeHtml(value: string) {
  const namedEntities: Record<string, string> = {
    amp: "&", apos: "'", gt: ">", lt: "<", nbsp: " ", quot: '"',
  };

  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code: string) => {
    if (code.startsWith("#x")) return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    if (code.startsWith("#")) return String.fromCodePoint(Number.parseInt(code.slice(1), 10));
    return namedEntities[code.toLowerCase()] ?? entity;
  });
}

function stripHtml(value: string) {
  return decodeHtml(value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
}

function truncateText(value: string, maxLength: number) {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength).trimEnd()}...`;
}

function formatPostMeta(date?: string, tag?: string) {
  const fallback = tag ? `Latest - ${tag}` : "Latest";
  if (!date) return fallback;

  return `${new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date))}${tag ? ` - ${tag}` : ""}`;
}

function formatReviewDate(date?: string) {
  if (!date) return "Verified review";

  return new Intl.DateTimeFormat("en", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(date));
}

function reviewTitleFromBody(body: string) {
  const firstSentence = body.split(/[.!?]/)[0]?.trim();
  if (!firstSentence) return "Verified customer review";
  return truncateText(firstSentence, 58);
}

function cleanReviewText(value: string) {
  return value
    .replace(/^[\s⭐★]+/u, "")
    .replace(/^["“]+/, "")
    .replace(/["”]+$/, "")
    .trim();
}

function parseWordPressReviews(html: string, date?: string): HomepageReview[] {
  if (typeof window === "undefined") return [];

  const doc = new DOMParser().parseFromString(html, "text/html");
  const paragraphs = Array.from(doc.querySelectorAll("p"))
    .map((paragraph) => decodeHtml(paragraph.textContent?.replace(/\s+/g, " ").trim() ?? ""))
    .filter(Boolean);

  const parsed: HomepageReview[] = [];

  for (let index = 0; index < paragraphs.length - 1; index += 2) {
    const quote = cleanReviewText(paragraphs[index]);
    const authorLine = paragraphs[index + 1]?.trim();

    if (!quote || !authorLine || quote.length < 24) continue;

    const [authorName, location] = authorLine.split(",").map((part) => part.trim());
    const author = authorName || authorLine;
    const locationLabel = location ? `, ${location}` : "";

    parsed.push({
      label: index === 0 ? "Featured Review" : "Customer Review",
      date: formatReviewDate(date),
      title: reviewTitleFromBody(quote),
      body: [quote],
      author: `${author}${locationLabel}`,
      initial: author.charAt(0).toUpperCase() || "C",
      photoClass: index % 2 === 0 ? "rc-photo-a" : "rc-photo-b",
      photo: index % 2 === 0 ? "living-room" : "bedroom",
    });
  }

  return parsed;
}

function getFeaturedImage(media?: WordPressMedia) {
  return (
    media?.media_details?.sizes?.large?.source_url ??
    media?.media_details?.sizes?.medium_large?.source_url ??
    media?.media_details?.sizes?.medium?.source_url ??
    media?.source_url
  );
}

function scrollCarousel(ref: RefObject<HTMLElement | null>, direction: -1 | 1) {
  const element = ref.current;
  if (!element) return;

  element.scrollBy({
    left: direction * element.clientWidth * 0.86,
    behavior: "smooth",
  });
}

function mapWordPressPost(post: WordPressPost, index: number): HomepageBlogPost {
  const tag = post._embedded?.["wp:term"]?.[0]?.[0]?.name ?? "Blog";
  const media = post._embedded?.["wp:featuredmedia"]?.[0];

  return {
    id: post.id,
    title: decodeHtml(stripHtml(post.title?.rendered ?? "Untitled post")),
    excerpt: truncateText(stripHtml(post.excerpt?.rendered ?? ""), 145),
    meta: formatPostMeta(post.date, tag),
    href: post.slug ? `/blog/${encodeURIComponent(post.slug)}/` : "/blog/",
    tag,
    className: blogPosts[index]?.className ?? "bc-a",
    visual: blogPosts[index]?.visual ?? "dining-room",
    imageUrl: getFeaturedImage(media),
    imageAlt: media?.alt_text || stripHtml(post.title?.rendered ?? "Blog post image"),
  };
}

function isReviewCategoryPost(post: WordPressPost) {
  return Boolean(
    post._embedded?.["wp:term"]?.some((termGroup) =>
      termGroup.some((term) => {
        const name = term.name?.toLowerCase();
        const slug = term.slug?.toLowerCase();
        return name === "reviews" || slug === "reviews";
      }),
    ),
  );
}

function mergeBlogPostsWithFallback(posts: HomepageBlogPost[], fallbackPosts: HomepageBlogPost[]) {
  const seen = new Set(posts.map((post) => post.href));
  const fallbackFill = fallbackPosts.filter((post) => !seen.has(post.href));
  return [...posts, ...fallbackFill].slice(0, Math.max(3, posts.length));
}

function Hero() {
  return (
    <section className="hero" aria-labelledby="h1">
      <div className="hero-txt">
        <span className="hero-eye">UK-MADE &bull; ORTHOPAEDIC MATTRESSES</span>
        <h1 id="h1">
          UK-Made
          <br />
          Orthopaedic Mattresses For <em>Firm, Supportive Sleep</em>
        </h1>
        <p className="hero-sub">
          We offer a focused range of UK-made orthopaedic mattresses in medium-to-firm, firm and extra-firm feels, with free delivery across Greater London. Each model combines supportive spring construction with carefully selected comfort layers, tufted finishes and an approximately 26cm mattress depth.
        </p>
        <div className="hero-stars" role="img" aria-label="5 star verified reviews">
          <span className="stars" aria-hidden="true">
            &#9733;&#9733;&#9733;&#9733;&#9733;
          </span>
          <span className="rating-text">5/5 from verified customers</span>
        </div>
        <div className="hero-btns">
          <Link href="/collections/bedroom/mattresses/" className={`btn btn-p ${primaryButtonClasses}`}>
            Shop Mattresses
          </Link>
          <a className={`btn btn-s ${secondaryButtonClasses}`} href={whatsappHref} target="_blank" rel="noopener noreferrer">
            Free Consultation
          </a>
        </div>
      </div>
      <div
        className="hero-vis hero-photo"
        style={imageStyle(remoteImages.hero)}
        role="img"
        aria-label="Bright bedroom with a white orthopaedic mattress and a scenic window view"
      >
        <div className="hero-photo-shade" aria-hidden="true" />
        <div className="hero-certifications" aria-label="Supplier certifications">
          <div className="hero-badge">
            <i aria-hidden="true"><AwardIcon kind="trophy" /></i>
            <strong>ISO 9001</strong>
          </div>
          <div className="hero-trust">
            <i aria-hidden="true">🌱</i>
            <strong>FSC Certified &amp; Carbon Neutral</strong>
          </div>
        </div>
      </div>
      <div className="scroll-hint" aria-hidden="true">
        <span>Scroll</span>
        <svg viewBox="0 0 24 24">
          <path d="M12 5v14M5 12l7 7 7-7" />
        </svg>
      </div>
    </section>
  );
}

/** Real figures only: live collections show how many categories their page has; the rest are coming soon. */
function collectionCountLabel(collection: (typeof collections)[number]) {
  if (!LIVE_COLLECTIONS.includes(collection.name)) return "Coming soon";
  const groups: number = collectionCategories.find((item) => item.href === `/collections/${collection.slug}/`)?.groups.length ?? 0;
  return `${groups} ${groups === 1 ? "category" : "categories"}`;
}

function Collections() {
  return (
    <section className="collections" id="collections" aria-labelledby="coll-h">
      <div className="wrap">
        <div className="coll-wrap">
          <Link href="/collections/bedroom/mattresses/classic-orthopaedic-mattress/" className="feat-card rv" aria-label="View Classic Ortho mattress">
            <div className="feat-thumb feat-thumb-photo" style={imageStyle(remoteImages.feature)} aria-hidden="true" />
            <div className="feat-info">
              <span className="feat-tag">MEDIUM-TO-FIRM</span>
              <p className="feat-name">Classic Ortho</p>
              <p className="feat-sub">Double-sided open coil support with a hand-tufted damask finish.</p>
              <span className={`btn btn-p btn-sm ${primaryButtonClasses}`} aria-hidden="true">
                View Classic Ortho
              </span>
            </div>
          </Link>
          <div>
            <div className="sec-hdr">
              <div>
                <span className="sec-lbl sec-lbl-lt">SHOP THE RANGE</span>
                <h2 className="h2lt rv" id="coll-h">
                  Explore Our Orthopaedic Mattresses
                </h2>
                <p>Compare our UK-made orthopaedic and pocket spring mattresses by firmness, construction and care style. Available in single, double and king sizes, with free delivery across Greater London.</p>
              </div>
              <Link href="/collections/" className="sec-lnk sec-lnk-lt shared-section-link rv" aria-label="View all collections">
                View All Mattresses
              </Link>
            </div>
            <div className="coll-grid">
              {collections.map((collection, index) => (
                <a
                  href={LIVE_COLLECTIONS.includes(collection.name) ? `/collections/${collection.slug}/` : "#"}
                  onClick={LIVE_COLLECTIONS.includes(collection.name) ? undefined : (event) => event.preventDefault()}
                  className={`cc rv${LIVE_COLLECTIONS.includes(collection.name) ? "" : " cc-disabled"}`}
                  aria-disabled={LIVE_COLLECTIONS.includes(collection.name) ? undefined : true}
                  tabIndex={LIVE_COLLECTIONS.includes(collection.name) ? undefined : -1}
                  aria-label={`${collection.name}, ${collectionCountLabel(collection)}`}
                  style={{ transitionDelay: `${index * 0.08}s` }}
                  key={collection.name}
                >
                  <div
                    className={`cc-thumb ${collection.className} cc-thumb-photo`}
                    style={imageStyle(remoteImages.collections[collection.slug as keyof typeof remoteImages.collections])}
                    aria-hidden="true"
                  >
                    <span className={`cc-badge${LIVE_COLLECTIONS.includes(collection.name) ? " cc-badge-live" : ""}`}>
                      {collection.badge}
                    </span>
                  </div>
                  <div className="cc-info">
                    <p className="cc-name">{collection.name}</p>
                    <p className="cc-count">{collectionCountLabel(collection)}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Lowest price customers pay across these products (the sale price of their cheapest size). */
function lowestPrice(products: MattressProduct[]) {
  const prices = products
    .map((product) => getCardPricing(product)?.sale ?? Number(product.price.replace(/[^0-9.]/g, "")))
    .filter((price) => Number.isFinite(price) && price > 0);
  if (!prices.length) return undefined;
  const lowest = Math.min(...prices);
  // Same format on every card: pounds and pence (£221.00, £268.60).
  return `From £${lowest.toFixed(2)}`;
}

function FeaturedMattresses() {
  // Prices come from the live catalogue (WooCommerce), so the cards always match the mattress listing.
  const { products } = useCatalog();
  const ortho = products.filter((product) => product.range !== "pocket" && !product.comingSoon);
  const pocket = products.filter((product) => product.range === "pocket" && !product.comingSoon);
  const featured: Array<{ title: string; copy: string; price?: string; image: string; badge: string; href?: string }> = [
    {
      title: "Orthopaedic Mattress",
      copy: "Coir-enhanced open coil support with wire-edge and butterfly support for a distinctly extra-firm feel.",
      price: lowestPrice(ortho),
      image: remoteImages.orthopaedicCard,
      badge: "Mattress Sale",
      href: "/collections/bedroom/mattresses/?type=orthopaedic",
    },
    pocket.length
      ? {
          title: "Pocket Spring Mattress",
          copy: "Individually wrapped pocket springs with memory foam comfort layers, from medium to extra-firm feels.",
          price: lowestPrice(pocket),
          image: "/Pocket%20Sprung%20Product%20Images/Ella%203000%20Main.webp",
          badge: "Mattress Sale",
          href: "/collections/bedroom/mattresses/?type=pocket-spring",
        }
      : {
          title: "Pocket Spring Mattress",
          copy: "Individually wrapped pocket springs with memory foam comfort layers.",
          image: remoteImages.featured[0],
          badge: "Coming Soon",
        },
    {
      title: "Hybrid Comfort Mattress",
      copy: "A firm spring mattress with foam encapsulation, deep adaptive memory foam and a premium knitted finish.",
      image: remoteImages.featured[1],
      badge: "Coming Soon",
    },
  ];

  return (
    <section className="featured-trends" aria-labelledby="featured-h">
      <div className="wrap">
        <div className="sec-hdr">
          <div>
            <span className="sec-lbl">CHOOSE BY FIRMNESS</span>
            <h2 className="h2dk rv" id="featured-h">Find Your Preferred Mattress Firmness</h2>
            <p>Choose between medium-to-firm, firm and extra-firm support. The right feel is personal, so compare the spring construction, comfort layers and care requirements behind each mattress before you decide</p>
            <Link href="/collections/bedroom/mattresses/" className="sec-lnk shared-section-link">Compare All Mattresses</Link>
          </div>
        </div>
        <div className="featured-grid">
          {featured.map(({ title, copy, price, image, badge, href }, index) => {
            const content = (
              <>
                <span className={badge === "Coming Soon" ? "featured-card-badge-coming-soon" : undefined}>{badge}</span>
                <strong>{title}</strong>
                <p>{copy}</p>
                {price ? (
                  <em className="featured-card-meta">
                    <span>{price}</span>
                    <span>Single · Double · King</span>
                  </em>
                ) : null}
              </>
            );
            const style = { ...imageStyle(image), transitionDelay: `${index * 0.08}s` };
            // Coming-soon ranges aren't clickable until they launch.
            return href ? (
              <Link className="featured-card featured-card-photo rv" href={href} style={style} key={title}>{content}</Link>
            ) : (
              <div className="featured-card featured-card-photo featured-card-disabled rv" style={style} aria-disabled="true" key={title}>{content}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  return (
    <section className="stats" id="stats" aria-labelledby="stats-h">
      <div className="wrap">
        <div className="sec-hdr">
          <div>
            <span className="sec-lbl">PROOF IN THE DETAILS</span>
            <h2 className="h2dk rv" id="stats-h">
              Our Mattress Range in Numbers
            </h2>
            <p>A focused UK-made mattress range built around clear firmness choices, straightforward specifications and practical details for customers in London and across the UK.</p>
          </div>
        </div>
        <div className="stats-grid">
          <div className="sc rv">
            <p className="sc-num" aria-label="5,000 plus orders delivered">
              5000+
            </p>
            <h3 className="sc-lbl">Orders Delivered</h3>
            <p className="sc-desc">Quality craftsmanship and a genuine commitment to your home.</p>
            <ul className="sc-badges" role="list">
              <li className="sc-badge"><span className="sc-dot" aria-hidden="true" />Satisfaction guaranteed</li>
              <li className="sc-badge"><span className="sc-dot" aria-hidden="true" />Sustainably sourced materials</li>
              <li className="sc-badge"><span className="sc-dot" aria-hidden="true" />1-year guarantee</li>
            </ul>
          </div>
          <div className="sc sc-vis rv" style={{ transitionDelay: ".1s" }}>
            <div className="sc-vis-img sc-vis-number" aria-hidden="true">35</div>
            <div className="sc-vis-body">
              <p className="sc-vis-lbl">Supplier Network</p>
              <p className="sc-vis-num" aria-label="Established since 1990">1990</p>
              <p className="sc-vis-sub">Established since 1990</p>
            </div>
          </div>
          <div className="sc rv" style={{ transitionDelay: ".2s" }}>
            <p className="sc-num" aria-label="4.9 out of 5 stars">4.9&#9733;</p>
            <h3 className="sc-lbl">Average Rating</h3>
            <p className="sc-desc">Exceptional attention to detail in every piece we make.</p>
            <ul className="sc-badges" role="list">
              <li className="sc-badge"><span className="sc-dot" aria-hidden="true" />Eco-friendly manufacturing</li>
              <li className="sc-badge"><span className="sc-dot" aria-hidden="true" />1-year guarantee</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Awards() {
  const marqueeAwards = [...awards, ...awards];

  return (
    <section className="awards" id="awards" aria-labelledby="awards-h">
      <div className="wrap">
        <div className="awards-intro rv">
          <span className="sec-lbl">Recognition &amp; Trust</span>
          <h2 id="awards-h" className="h2dk">Awards &amp; Certifications</h2>
          <p>Our mattress supply chain is supported by recognised management-system standards covering quality, environmental responsibility, information security and workplace health and safety. Product-specific standards are shown only where they apply to the mattress or bed component concerned.</p>
        </div>
      </div>
      <div className="wrap">
        <div className="marquee-outer" aria-label="Awards and certifications" role="region">
          <div className="marquee-track" aria-hidden="true">
            {marqueeAwards.map(([className, icon, org, name, year, image, href], index) => {
              const AwardTag = href ? "a" : "div";

              return (
              <AwardTag className={`mq-card ${className}`} href={href} target={href ? "_blank" : undefined} rel={href ? "noopener noreferrer" : undefined} key={`${name}-${index}`}>
                <span className="mq-icon">
                  {image ? <Image className="mq-img" src={image} alt="" width={54} height={54} /> : <AwardIcon kind={icon} />}
                </span>
                <div className="mq-body">
                  <span className="mq-org">{org}</span>
                  <span className="mq-name">{name}</span>
                  <span className="mq-year">{year}</span>
                </div>
              </AwardTag>
            );
            })}
          </div>
        </div>
      </div>
      <div className="wrap">
        <ul className="awards-sr-list sr" role="list">
          {awards.map(([, , org, name, year]) => (
            <li key={name}>{`${org} ${name} ${year}`}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Reviews() {
  const [reviewItems, setReviewItems] = useState<HomepageReview[]>(
    reviews.map((review) => ({
      ...review,
      body: [...review.body],
    })),
  );

  useEffect(() => {
    const controller = new AbortController();
    const reviewsUrl = new URL("https://peru-armadillo-169520.hostingersite.com/wp-json/wp/v2/posts");
    reviewsUrl.searchParams.set("slug", "852-2");
    reviewsUrl.searchParams.set("_", String(Date.now()));

    async function loadWordPressReviews() {
      try {
        const response = await fetch(reviewsUrl.toString(), {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = (await response.json()) as WordPressReviewPost[];
        const post = data[0];
        const nextReviews = post?.content?.rendered
          ? parseWordPressReviews(post.content.rendered, post.modified ?? post.date)
          : [];

        if (nextReviews.length) {
          setReviewItems(nextReviews);
        }
      } catch {
        // Keep the local fallback reviews when WordPress is unavailable.
      }
    }

    loadWordPressReviews();

    return () => controller.abort();
  }, []);

  return (
    <CustomerReviews
      key={reviewItems.map((review) => review.title).join("|")}
      intro="Real feedback from verified mattress purchases, shown in our customers' own words."
      reviews={reviewItems.map((review, index) => ({
        id: `${review.author}-${index}`,
        name: review.author,
        date: Number.isNaN(Date.parse(review.date)) ? ["2026-08-16", "2026-08-02"][index % 2] : review.date,
        rating: 5,
        verified: true,
        comment: review.body.join(" "),
        media: index === 0 ? ["/capri-ortho-mattress-bedroom-lifestyle.jpeg"] : undefined,
      }))}
    />
  );
}

function Blog({ initialPosts = [] }: { initialPosts?: WordPressPost[] }) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const fallbackPosts = useMemo(
    () =>
      blogPosts
        .map((post, index) => ({
          id: post.title,
          title: post.title,
          excerpt: post.excerpt,
          meta: post.meta,
          href: `/blog/${post.slug}/`,
          tag: post.tag,
          className: post.className,
          visual: post.visual,
          imageUrl: remoteImages.featured[index % remoteImages.featured.length],
          imageAlt: `${post.title} image`,
        }))
        .map((post, index) => ({ ...post, id: `${post.id}-${index}` })),
    [],
  );
  const hasRealInitialPosts = initialPosts.some((post) => post.id > 0);
  const [posts, setPosts] = useState<HomepageBlogPost[]>(() =>
    initialPosts.length
      ? mergeBlogPostsWithFallback(initialPosts.filter((post) => !isReviewCategoryPost(post)).map(mapWordPressPost), fallbackPosts)
      : fallbackPosts,
  );

  useEffect(() => {
    fallbackPosts.forEach((post) => {
      if (!post.href || post.href === "/blog/") return;
      const prefetch = document.createElement("link");
      prefetch.rel = "prefetch";
      prefetch.href = post.href;
      document.head.appendChild(prefetch);
    });
  }, [fallbackPosts]);

  useEffect(() => {
    // The build-time (static export) fetch to WordPress can fail from Vercel's build
    // network even though the host serves real browsers fine, so re-fetch client-side
    // here whenever we only have the local fallback content.
    if (hasRealInitialPosts) return;

    const controller = new AbortController();
    const postsUrl = new URL("https://peru-armadillo-169520.hostingersite.com/wp-json/wp/v2/posts");
    postsUrl.searchParams.set("per_page", "100");
    postsUrl.searchParams.set("_embed", "1");
    postsUrl.searchParams.set("categories_exclude", "31");
    postsUrl.searchParams.set("orderby", "date");
    postsUrl.searchParams.set("order", "desc");

    async function loadWordPressPosts() {
      try {
        const response = await fetch(postsUrl.toString(), {
          cache: "no-store",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });

        if (!response.ok) {
          console.error(`Blog client refetch: WordPress returned ${response.status}`);
          return;
        }

        const data = (await response.json()) as WordPressPost[];
        if (!Array.isArray(data) || data.length === 0) return;

        const blogOnlyPosts = data.filter((post) => !isReviewCategoryPost(post));
        if (!blogOnlyPosts.length) return;

        setPosts(mergeBlogPostsWithFallback(blogOnlyPosts.map(mapWordPressPost), fallbackPosts));
      } catch (error) {
        // Keep the local fallback cards when the WordPress host rejects a browser request.
        if ((error as Error)?.name !== "AbortError") {
          console.error("Blog client refetch failed", error);
        }
      }
    }

    const idleId =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(loadWordPressPosts, { timeout: 1200 })
        : globalThis.setTimeout(loadWordPressPosts, 150);

    return () => {
      controller.abort();
      if ("cancelIdleCallback" in window && typeof idleId === "number") {
        window.cancelIdleCallback(idleId);
      } else if (typeof idleId === "number") {
        globalThis.clearTimeout(idleId);
      }
    };
  }, [fallbackPosts, hasRealInitialPosts]);

  return (
    <section className="blog" id="blog" aria-labelledby="blog-h">
      <div className="wrap">
        <div className="sec-hdr rv">
          <div>
            <span className="sec-lbl sec-lbl-lt">MATTRESS GUIDES &amp; ADVICE</span>
            <h2 className="h2lt" id="blog-h">From Our Mattress Guides</h2>
            <p>Clear, evidence-led guides to orthopaedic mattresses, firmness and mattress construction, written to help UK shoppers compare options before they buy.</p>
          </div>
          <div className="blog-head-actions">
            <Link href="/blog/" className="sec-lnk sec-lnk-lt shared-section-link" aria-label="View all blog articles">View All Mattress Guides</Link>
            <div className="carousel-actions carousel-actions-lt" aria-label="Blog carousel controls">
              <button type="button" aria-label="Previous blog post" onClick={() => scrollCarousel(sliderRef, -1)}>
                &larr;
              </button>
              <button type="button" aria-label="Next blog post" onClick={() => scrollCarousel(sliderRef, 1)}>
                &rarr;
              </button>
            </div>
          </div>
        </div>
        <div className="blog-grid carousel-track" ref={sliderRef}>
          {posts.map((post, index) => (
            <Link
              className="bc rv"
              href={post.href}
              key={post.id}
              aria-label={`Read blog post: ${post.title}`}
            >
              <div
                className={`bc-thumb ${post.className}${post.imageUrl ? " bc-thumb-photo" : ""}`}
              >
                {post.imageUrl ? (
                  <img
                    src={post.imageUrl}
                    alt={post.imageAlt ?? ""}
                    loading={index < 3 ? "eager" : "lazy"}
                    fetchPriority={index < 3 ? "high" : "auto"}
                    decoding="async"
                  />
                ) : (
                  <BlogVisual kind={post.visual} />
                )}
              </div>
              <div className="bc-body">
                <span className="bc-tag">{post.tag}</span>
                <h3 className="bc-head">{post.title}</h3>
                <p className="bc-exc">{post.excerpt}</p>
                <p className="bc-meta">{post.meta}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [activeIndex, setActiveIndex] = useState<Set<number>>(new Set());
  const columns = [
    faqs.filter((_, index) => index % 2 === 0),
    faqs.filter((_, index) => index % 2 === 1),
  ];

  return (
    <section className="faq" id="faq" aria-labelledby="faq-h">
      <div className="wrap">
        <div className="faq-intro rv">
          <span className="sec-lbl">MATTRESS QUESTIONS, ANSWERED</span>
          <h2 id="faq-h" className="h2dk">Frequently Asked Questions</h2>
          <p>Straight answers to common questions about orthopaedic mattresses, firmness, spring systems, mattress care, London delivery and buying online in the UK.</p>
          <Link className="faq-link shared-section-link" href="/faq/">View all FAQs</Link>
        </div>
        <div className="faq-grid" role="list">
          {columns.map((column, columnIndex) => (
            <div className="faq-col" key={columnIndex}>
              {column.map(([question, answer]) => {
                const index = faqs.findIndex(([faqQuestion]) => faqQuestion === question);
                const isOpen = activeIndex.has(index);
                const answerId = `faq-answer-${index}`;

                return (
                  <div className="fi rv" role="listitem" style={{ transitionDelay: `${index * 0.06}s` }} key={question}>
                    <button
                      className="fi-btn"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      type="button"
                      onClick={() => setActiveIndex((current) => {
                        const next = new Set(current);
                        if (next.has(index)) next.delete(index); else next.add(index);
                        return next;
                      })}
                    >
                      <span className="fi-q" style={{ fontSize: "15px", lineHeight: 1.35 }}>{question}</span>
                      <span className="fi-icon" style={{ width: 36, height: 36, fontSize: 22 }} aria-hidden="true">{isOpen ? "-" : "+"}</span>
                    </button>
                    <div className="fi-body" id={answerId} aria-hidden={!isOpen}>
                      <p className="fi-a">{answer}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<NewsletterErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [welcome, setWelcome] = useState<{ message: string; code?: WelcomeCode } | null>(null);

  useEffect(() => {
    if (!showSuccess) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowSuccess(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showSuccess]);

  function onEmailChange(event: ChangeEvent<HTMLInputElement>) {
    setEmail(event.target.value.slice(0, 80));
    setErrors((current) => ({ ...current, email: undefined, form: undefined }));
  }

  function onFirstNameChange(event: ChangeEvent<HTMLInputElement>) {
    setFirstName(event.target.value.slice(0, 40));
    setErrors((current) => ({ ...current, firstName: undefined, form: undefined }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateNewsletter(email, firstName, website);

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    // Sign up and email the 10% welcome code (WordPress discount snippet).
    setSubmitting(true);
    if ((await emailDomainAcceptsMail(email)) === false) {
      setSubmitting(false);
      setErrors({ email: "This email address can't receive emails. Please check it for typos." });
      return;
    }
    const result = await subscribeToNewsletter({ email, firstName, website });
    setSubmitting(false);
    if (!result.ok) {
      setErrors({ form: result.message });
      return;
    }

    setEmail("");
    setFirstName("");
    setWebsite("");
    setErrors({});
    setWelcome({ message: result.message, code: result.welcome });
    setShowSuccess(true);
  }

  return (
    <section className="bottom" id="contact" aria-labelledby="nl-h">
      <div className="wrap">
        <div className="contact-section-head rv">
          <span className="sec-lbl">LONDON MATTRESS SUPPORT &amp; OFFERS</span>
          <h2>Need Help Choosing an Orthopaedic Mattress?</h2>
          <p>
            We serve mattress customers across London and the UK, with practical guidance on firmness, construction and mattress care, plus 10% off the first mattress order for new subscribers.
          </p>
        </div>
        <div className="bot-grid">
          <div className="nl rv">
            <span className="nl-tag">JOIN & SAVE 10%</span>
            <h3 id="nl-h">Get 10% Off Your First Order</h3>
            <p className="nl-intro">
              Subscribe for mattress buying guides, care advice and product updates. New subscribers receive a 10% discount code for their first order. Terms apply.
            </p>
            <form className="nl-form" onSubmit={onSubmit} noValidate aria-label="Newsletter sign-up">
              {errors.form ? (
                <p className="form-alert" role="alert">
                  {errors.form}
                </p>
              ) : null}
              <div className="fg">
                <label htmlFor="nl-email">Email address <span aria-hidden="true" className="req">*</span></label>
                <input
                  type="email"
                  id="nl-email"
                  name="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={80}
                  pattern="[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,24}"
                  required
                  aria-required="true"
                  aria-describedby="nl-err"
                  aria-invalid={errors.email ? "true" : "false"}
                  value={email}
                  onChange={onEmailChange}
                  onBlur={() => setEmail((value) => value.trim().toLowerCase())}
                />
                <span className={`f-err${errors.email ? " show" : ""}`} id="nl-err" role="alert" aria-live="polite">
                  {errors.email}
                </span>
              </div>
              <div className="fg">
                <label htmlFor="nl-name">First name</label>
                <input
                  type="text"
                  id="nl-name"
                  name="fname"
                  placeholder="Your first name"
                  autoComplete="given-name"
                  maxLength={40}
                  pattern="[A-Za-z][A-Za-z' -]{0,39}"
                  aria-describedby="nl-name-err"
                  aria-invalid={errors.firstName ? "true" : "false"}
                  value={firstName}
                  onChange={onFirstNameChange}
                  onBlur={() => setFirstName((value) => normalizeSpaces(value))}
                />
                <span className={`f-err${errors.firstName ? " show" : ""}`} id="nl-name-err" role="alert" aria-live="polite">
                  {errors.firstName}
                </span>
              </div>
              <div className="hp-field" aria-hidden="true">
                <label htmlFor="nl-website">Website</label>
                <input
                  type="text"
                  id="nl-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                />
              </div>
              <button type="submit" className={`btn btn-p ${primaryButtonClasses}`} disabled={submitting}>
                Get My 10% Code
              </button>
            </form>
            <ul className="nl-list" aria-label="Newsletter topics">
              <li>Mattress buying guides</li>
              <li>Firmness &amp; comfort advice</li>
              <li>Mattress care tips</li>
              <li>Subscriber-only offers</li>
            </ul>
          </div>
          <address className="map-card rv map-address">
            <div className="map-vis">
              <iframe
                title="Google map for OrthoBedroom"
                src="https://maps.google.com/maps?q=70%20Ilford%20Lane%2C%20London%20IG1%202LA&t=&z=15&ie=UTF8&iwloc=&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="map-info">
              <p className="map-name">Showroom Address:</p>
              <p className="map-addr">
                70 Ilford Lane
                <br />
                Ilford
                <br />
                London
                <br />
                IG1 2LA
                <br />
                United Kingdom
              </p>
              <div className="map-hours-table" aria-label="Opening times">
                <div className="map-hours-row">
                  <span>Mon-Fri</span>
                  <strong>9am-5pm</strong>
                </div>
                <div className="map-hours-row">
                  <span>Saturday</span>
                  <strong>10am-4pm</strong>
                </div>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=70%20Ilford%20Lane%2C%20London%20IG1%202LA"
                className={`btn btn-s directions-btn ${secondaryButtonClasses}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Get directions to our London showroom, opens Google Maps"
              >
                Get Directions
              </a>
            </div>
          </address>
        </div>
      </div>
      {showSuccess ? (
        <div className="modal-backdrop" role="presentation" onMouseDown={() => setShowSuccess(false)}>
          <div
            className="success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="subscribe-success-title"
            aria-describedby="subscribe-success-copy"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button className="modal-close" type="button" aria-label="Close subscription confirmation" onClick={() => setShowSuccess(false)}>
              x
            </button>
            <span className="modal-kicker">{welcome?.code ? "Subscribed" : "Check your inbox"}</span>
            <h3 id="subscribe-success-title">{welcome?.code ? "Thank you for subscribing." : "Please confirm your email."}</h3>
            <p id="subscribe-success-copy">
              {welcome?.code
                ? "Here's your welcome code. We've also emailed it to you, so you can use it whenever you're ready."
                : welcome?.message ?? "Thanks for signing up."}
            </p>
            {welcome?.code ? <WelcomeCodeCard welcome={welcome.code} /> : null}
            <button className={`btn btn-p ${primaryButtonClasses}`} type="button" onClick={() => setShowSuccess(false)}>
              Done
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function CampaignPopup() {
  const [visible, setVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<NewsletterErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState<{ message: string; code?: WelcomeCode } | null>(null);

  useEffect(() => {
    const collectionsSection = document.getElementById("collections");
    if (!collectionsSection) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: [0.5] });
    observer.observe(collectionsSection);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setVisible(false);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateNewsletter(email, firstName, website);

    if (Object.values(nextErrors).some(Boolean)) {
      setErrors(nextErrors);
      return;
    }

    // Sign up and email the 10% welcome code (WordPress discount snippet).
    setSubmitting(true);
    if ((await emailDomainAcceptsMail(email)) === false) {
      setSubmitting(false);
      setErrors({ email: "This email address can't receive emails. Please check it for typos." });
      return;
    }
    const result = await subscribeToNewsletter({ email, firstName, website });
    setSubmitting(false);
    if (!result.ok) {
      setErrors({ form: result.message });
      return;
    }

    setEmail("");
    setFirstName("");
    setWebsite("");
    setErrors({});
    setSubscribed({ message: result.message, code: result.welcome });
  }

  const popupStyle: CSSProperties = {
    position: "fixed",
    right: "24px",
    bottom: "24px",
    zIndex: 760,
    width: "min(360px, calc(100vw - 32px))",
    border: "1px solid var(--bdr)",
    borderRadius: "var(--rl)",
    background: "rgba(255,255,255,.98)",
    boxShadow: "var(--sh3)",
    padding: "24px",
    color: "var(--body)",
  };

  const closeStyle: CSSProperties = {
    position: "absolute",
    top: "12px",
    right: "12px",
    width: "32px",
    height: "32px",
    border: "1px solid var(--bdr)",
    borderRadius: "50%",
    background: "var(--bg1)",
    color: "var(--navy)",
    cursor: "pointer",
    fontSize: "18px",
    lineHeight: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  const fieldStyle: CSSProperties = {
    minHeight: "40px",
    border: "1.5px solid var(--bdr)",
    borderRadius: "var(--r)",
    background: "var(--bg1)",
    padding: "9px 12px",
    font: "inherit",
    color: "var(--navy)",
  };

  return (
    <aside className={`campaign-popup${visible ? " is-visible" : ""}`} aria-hidden={!visible} aria-labelledby="campaign-popup-title" style={popupStyle}>
      <button className="campaign-popup-close" type="button" aria-label="Close campaign offer" onClick={() => setVisible(false)} style={closeStyle}>
        x
      </button>
      <span className="campaign-popup-kicker" style={{ display: "block", margin: "0 42px 8px 0", color: "var(--blue)", fontSize: "10px", fontWeight: 900, letterSpacing: ".14em", textTransform: "uppercase" }}>New member offer</span>
      <h2 id="campaign-popup-title" style={{ margin: 0, color: "var(--navy)", fontSize: "25px", lineHeight: 1.12 }}>Get 10% off your first order.</h2>
      <p style={{ margin: "10px 0 16px", fontSize: "13px", lineHeight: 1.55, color: "var(--body)" }}>Subscribe for launch offers, mattress sale updates, and room styling guides.</p>
      {subscribed ? (
        <div className="campaign-popup-success" role="status" style={{ border: "1px solid rgba(46,125,50,.28)", borderRadius: "var(--r)", background: "rgba(46,125,50,.08)", padding: "12px", color: "var(--ok)", fontSize: "13px", fontWeight: 800, lineHeight: 1.45 }}>
          {subscribed.code ? "You're subscribed. Here's your welcome code:" : subscribed.message}
          {subscribed.code ? <WelcomeCodeCard welcome={subscribed.code} /> : null}
        </div>
      ) : (
        <form className="campaign-popup-form" onSubmit={onSubmit} noValidate style={{ display: "grid", gap: "10px" }}>
          <label style={{ display: "grid", gap: "5px", fontSize: "12px", fontWeight: 800, color: "var(--navy)" }}>
            <span>First name</span>
            <input
              type="text"
              value={firstName}
              onChange={(event) => {
                setFirstName(event.target.value.slice(0, 40));
                setErrors((current) => ({ ...current, firstName: undefined, form: undefined }));
              }}
              aria-invalid={Boolean(errors.firstName)}
              style={fieldStyle}
            />
          </label>
          {errors.firstName ? <small className="campaign-popup-error">{errors.firstName}</small> : null}
          <label style={{ display: "grid", gap: "5px", fontSize: "12px", fontWeight: 800, color: "var(--navy)" }}>
            <span>Email address</span>
            <input
              type="email"
              value={email}
              placeholder="you@example.com"
              onChange={(event) => {
                setEmail(event.target.value.slice(0, 80));
                setErrors((current) => ({ ...current, email: undefined, form: undefined }));
              }}
              aria-invalid={Boolean(errors.email)}
              required
              style={fieldStyle}
            />
          </label>
          {errors.email ? <small className="campaign-popup-error">{errors.email}</small> : null}
          <label className="hp-field">
            <span>Website</span>
            <input type="text" value={website} onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} autoComplete="off" />
          </label>
          {errors.form ? <div className="campaign-popup-error">{errors.form}</div> : null}
          <button type="submit" disabled={submitting} style={{ minHeight: "42px", border: "2px solid var(--blue)", borderRadius: "var(--r)", background: "var(--blue)", color: "#fff", font: "900 14px/1.2 var(--sans)", cursor: "pointer" }}>Subscribe</button>
        </form>
      )}
    </aside>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scrollToPageTop(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault();
    const scrollingElement = document.scrollingElement ?? document.documentElement;
    const setAbsoluteTop = () => {
      scrollingElement.scrollTop = 0;
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    setAbsoluteTop();
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    window.setTimeout(setAbsoluteTop, 450);
  }

  return (
    <>
      <a
        href="#page-top"
        className={`btt${visible ? " show" : ""}`}
        aria-label="Back to top of page"
        hidden={!visible}
        onClick={scrollToPageTop}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </a>
    </>
  );
}

function useRevealOnScroll() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;

    const items = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    let ready = false;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!ready) {
            ready = true;
            items.forEach((item) => {
              const rect = item.getBoundingClientRect();
              const inView = rect.top < window.innerHeight && rect.bottom > 0;
              item.classList.toggle("anim", !inView);
              item.classList.toggle("in", inView);
            });
          }

          if (entry.isIntersecting) {
            entry.target.classList.remove("anim");
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

export function HomePage({ initialBlogPosts = [] }: { initialBlogPosts?: WordPressPost[] }) {
  useRevealOnScroll();

  return (
    <>
      <span id="page-top" className="page-top-anchor" aria-hidden="true" />
      <a href="#main" className="skip">Skip to main content</a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Collections />
        <FeaturedMattresses />
        <Stats />
        <Awards />
        <Reviews />
        <Blog initialPosts={initialBlogPosts} />
        <Faq />
        <Contact />
      </main>
      <SiteFooter />
      <CampaignPopup />
      <BackToTop />
    </>
  );
}
