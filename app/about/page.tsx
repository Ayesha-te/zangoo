import type { Metadata } from "next";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import styles from "@/app/components/site/infoPage.module.css";

// Client copy: OrthoBedroom_About_Us_Content_V2 + wireframe v1.0 (28/11/2026). No sales CTAs or policy sections.
export const metadata: Metadata = {
  title: "About OrthoBedroom | British-Made Mattresses",
  description: "Discover OrthoBedroom, a London-focused online mattress retailer offering British-made orthopaedic and pocket sprung mattresses, honest value and personalised advice.",
  alternates: { canonical: "/about/" },
};

const SITE = "https://www.orthobedroom.co.uk";

const VALUES = [
  { title: "Quality & Integrity", text: "We place quality and integrity at the centre of our product selection, working with suppliers whose products and manufacturing standards align with our expectations." },
  { title: "Honesty & Transparency", text: "We believe customers deserve accurate product descriptions, understandable specifications and clear information without unnecessary complexity or misleading claims." },
  { title: "Accessible Quality", text: "Comfort and quality should not be reserved exclusively for premium budgets. We aim to offer well-considered mattress options at a range of price points." },
  { title: "Customer First", text: "Every customer has different comfort preferences and requirements. We believe in listening, understanding and providing helpful guidance rather than encouraging unnecessary purchases." },
  { title: "Responsible Sourcing", text: "We recognise the importance of responsible supplier selection and value manufacturing practices that demonstrate attention to quality, environmental management and workplace standards." },
  { title: "Continuous Improvement", text: "We are committed to learning, listening to customer feedback and continually improving our products, information and customer experience." },
];

const STANDARDS = [
  { title: "ISO 9001", label: "Quality Management", text: "A framework for consistent quality management and continual improvement." },
  { title: "ISO 14001", label: "Environmental Management", text: "A framework for managing environmental responsibilities and improving environmental performance." },
  { title: "ISO 27001", label: "Information Security Management", text: "A framework for managing information security risks and protecting information." },
  { title: "ISO 45001", label: "Occupational Health & Safety Management", text: "A framework for managing occupational health and safety risks and supporting safer working environments." },
];

const FACTS = [
  ["Trading Brand", "OrthoBedroom"],
  ["Legal Company Name", "THEQUALITYPRODUCTS LTD"],
  ["Company Registration Number", "12728828"],
  ["Registered Office", "88 High Street, Cheltenham, GL50 1EG, United Kingdom"],
  ["Business Model", "Online mattress retailer"],
  ["Primary Market", "London, United Kingdom"],
  ["Company Established", "2020"],
  ["Brand Established", "2026"],
  ["Website", "orthobedroom.co.uk"],
];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${SITE}/about/#page`,
      url: `${SITE}/about/`,
      name: "About OrthoBedroom",
      inLanguage: "en-GB",
      about: { "@id": `${SITE}/#organization` },
    },
    {
      "@type": "OnlineStore",
      "@id": `${SITE}/#organization`,
      name: "OrthoBedroom",
      url: SITE,
      legalName: "THEQUALITYPRODUCTS LTD",
      foundingDate: "2026",
      areaServed: "London, United Kingdom",
      description: "A London-focused online mattress retailer specialising in British-made orthopaedic and pocket sprung mattresses.",
      parentOrganization: { "@type": "Organization", name: "THEQUALITYPRODUCTS LTD", foundingDate: "2020", identifier: "12728828" },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "About Us", item: `${SITE}/about/` },
      ],
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <Breadcrumbs items={[{ label: "About Us" }]} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          {/* 01 Brand introduction */}
          <header className={styles.hero}>
            <h1>About OrthoBedroom</h1>
            <p className={styles.tagline}>British-Made Comfort. Honest Value. Better Sleep.</p>
            <p>
              We believe that everyone deserves a comfortable, supportive mattress and the confidence to choose the right one. At OrthoBedroom, we bring
              together British-made quality, thoughtful product selection and a customer-first approach to make better sleep more accessible.
            </p>
          </header>

          {/* 02 Who we are */}
          <section className={`${styles.section} ${styles.split}`} aria-labelledby="about-who">
            <div className={styles.splitImage}>
              <img src="/bedroom%20category%20banner.webp" alt="British-made mattress in a contemporary bedroom" width="1672" height="941" />
            </div>
            <div>
              <h2 id="about-who">Who We Are</h2>
              <p>OrthoBedroom is a London-focused online mattress retailer specialising in British-made orthopaedic and pocket sprung mattresses.</p>
              <p>
                Established in 2026 by THEQUALITYPRODUCTS LTD, our brand was created with a clear purpose: to make choosing a quality mattress simpler, more
                accessible and more transparent.
              </p>
              <p>Working with carefully selected UK suppliers, we offer a considered range of mattresses designed to suit different comfort preferences, support requirements and budgets.</p>
              <p>From traditional open coil orthopaedic mattresses to individually responsive pocket sprung designs, our collection reflects our commitment to quality, comfort and honest value.</p>
              <p>As an online-first retailer, we focus on providing clear product information, personalised buying advice and a straightforward shopping experience.</p>
            </div>
          </section>

          {/* 03 Story & purpose */}
          <section className={`${styles.section} ${styles.narrow}`} aria-labelledby="about-story">
            <h2 id="about-story" className={styles.center}>Our Story &amp; Purpose</h2>
            <p className={`${styles.sub} ${styles.center}`}>From Online Retail to Better Everyday Living</p>
            <p>
              Our journey began in 2020 with the establishment of THEQUALITYPRODUCTS LTD, initially specialising in selling kitchenware online, primarily
              through Amazon.
            </p>
            <p>Through our experience in online retail, we developed an understanding of customer expectations, product quality and the importance of providing a reliable and transparent shopping experience.</p>
            <p>In 2025, we expanded into furniture and began building relationships with trusted UK suppliers, broadening our product offering to bring quality home products to our customers.</p>
            <p>This natural progression led to the establishment of OrthoBedroom in 2026, a dedicated online mattress brand specialising in British-made orthopaedic and pocket sprung mattresses.</p>
            <p>OrthoBedroom was created with a clear purpose: to make choosing a quality mattress simpler, more accessible and more transparent.</p>
            <p>With so many mattress types, firmness levels, materials and competing claims, finding the right mattress can often feel overwhelming.</p>
            <p>We believe customers should be able to understand what they are buying, how a mattress is constructed and whether its features are suited to their individual preferences.</p>
            <p>Rather than making exaggerated promises or focusing solely on trends, we prioritise practical comfort, supportive construction, transparent information and meaningful value.</p>
            <p>Our purpose is to help customers make informed decisions about an important part of their everyday lives.</p>
            <p><strong>Because a mattress is more than a household purchase. It is something we rely on every night.</strong></p>
          </section>

          {/* 04 Mission & vision */}
          <section className={styles.section} aria-labelledby="about-mission">
            <h2 id="about-mission" className={styles.center}>Our Mission &amp; Vision</h2>
            <div className={styles.cards2}>
              <article className={styles.card}>
                <h3>Our Mission</h3>
                <p>Our mission is to make quality mattresses and comfortable sleep more accessible through carefully selected British-made products, honest pricing and helpful, personalised guidance.</p>
                <p>We aim to simplify the mattress buying experience by giving customers the information and support they need to choose with confidence, regardless of their budget or previous mattress buying experience.</p>
              </article>
              <article className={styles.card}>
                <h3>Our Vision</h3>
                <p>Our vision is to build a trusted British online brand recognised for quality, integrity and customer care.</p>
                <p>Starting with mattresses and sleep comfort, we aspire to develop a thoughtfully selected range of products that contribute to more comfortable bedrooms and better everyday living.</p>
                <p>We believe sustainable business growth begins with earning customer trust and consistently delivering on our commitments.</p>
              </article>
            </div>
          </section>

          {/* 05 Core values */}
          <section className={styles.section} aria-labelledby="about-values">
            <h2 id="about-values" className={styles.center}>Our Core Values</h2>
            <div className={styles.cards3}>
              {VALUES.map((value) => (
                <article className={styles.card} key={value.title}>
                  <h3>{value.title}</h3>
                  <p>{value.text}</p>
                </article>
              ))}
            </div>
          </section>

          {/* 06 Approach to quality */}
          <section className={`${styles.section} ${styles.split} ${styles.splitReverse}`} aria-labelledby="about-quality">
            <div>
              <h2 id="about-quality">Our Approach to Quality</h2>
              <p className={styles.sub}>Carefully Selected. British-Made.</p>
              <p>Quality begins with the choices we make before a mattress becomes part of our collection.</p>
              <p>We work with carefully selected UK suppliers to offer British-made mattresses that bring together supportive construction, practical comfort and thoughtful design.</p>
              <p>Our product selection considers several important characteristics:</p>
              <ul className={styles.list}>
                <li>Mattress construction and spring systems</li>
                <li>Comfort layers and filling materials</li>
                <li>Firmness and support characteristics</li>
                <li>Fabric quality and finishing</li>
                <li>Product care and practical everyday use</li>
                <li>Overall quality and value</li>
              </ul>
              <p>Our orthopaedic mattress collection focuses on supportive construction, with options ranging from medium to firm through to extra firm.</p>
              <p>Our pocket sprung mattress collection offers individually encased spring systems, providing a different approach to comfort, responsiveness and support.</p>
              <p>We understand that no single mattress is the right choice for everyone. That is why we focus on offering a range of designs and comfort options rather than presenting one universal solution.</p>
              <p>By sourcing British-made mattresses and prioritising clear product specifications, we aim to help customers understand the quality and construction behind their purchase.</p>
            </div>
            <div className={styles.splitImage}>
              <img src="/capri-ortho-mattress-damask-fabric-close-up.jpeg" alt="Mattress construction showing comfort layers and spring support" width="1200" height="750" loading="lazy" />
            </div>
          </section>

          {/* 07 Supplier standards */}
          <section className={styles.section} aria-labelledby="about-standards">
            <h2 id="about-standards" className={styles.center}>Quality Standards &amp; Responsible Sourcing</h2>
            <p className={`${styles.sub} ${styles.center}`}>Quality That Begins with Our Suppliers</p>
            <div className={styles.narrow}>
              <p>We believe responsible retailing starts with understanding where our products come from and the standards behind their production.</p>
              <p>Our approach to supplier selection considers manufacturing quality, documented management systems and responsible business practices.</p>
              <p>The management standards identified within our supplier network include:</p>
            </div>
            <div className={`${styles.cards4} ${styles.centerCards}`}>
              {STANDARDS.map((standard) => (
                <article className={styles.card} key={standard.title}>
                  <h3>{standard.title}</h3>
                  <p className={styles.cardLead}>{standard.label}</p>
                  <p>{standard.text}</p>
                </article>
              ))}
            </div>
            <div className={styles.narrow} style={{ marginTop: 18 }}>
              <p className={styles.small}>
                These standards relate to the relevant suppliers and the scope of their certified management systems. They should not be interpreted as
                independent certifications held by OrthoBedroom or as individual mattress product certifications.
              </p>
              <p>We recognise that responsible sourcing is an ongoing commitment. As our business develops, we aim to continue reviewing supplier standards and improving the way we select and present our products.</p>
            </div>
          </section>

          {/* 08 Commitment to customers */}
          <section className={`${styles.section} ${styles.split}`} aria-labelledby="about-customers">
            <div className={styles.splitImage}>
              <img src="/capri-ortho-mattress-bedroom-lifestyle.jpeg" alt="Contemporary bedroom designed for everyday comfort" width="1200" height="750" loading="lazy" />
            </div>
            <div>
              <h2 id="about-customers">Our Commitment to Our Customers</h2>
              <p className={styles.sub}>Personal Guidance. Honest Information. Genuine Care.</p>
              <p>Buying a mattress is a personal decision. Sleeping position, firmness preferences, budget and individual comfort requirements can all influence which mattress is most suitable.</p>
              <p>At OrthoBedroom, we believe our responsibility goes beyond simply offering a range of products.</p>
              <p>We are committed to helping customers understand the differences between mattress types, compare available options and make informed purchasing decisions.</p>
              <p>Our free, personalised mattress buying advice is designed to help customers explore suitable options based on their preferences and practical requirements.</p>
              <p>We also believe that customer confidence is built through accurate product information, approachable customer support, honest communication and a willingness to listen.</p>
              <p>Whether someone is purchasing their first mattress, replacing an existing one or furnishing a new home, our aim is to make the experience straightforward and reassuring.</p>
              <p>We value customer feedback and see it as an important part of improving the OrthoBedroom experience.</p>
            </div>
          </section>

          {/* 09 Looking ahead */}
          <section className={styles.band} aria-labelledby="about-future">
            <h2 id="about-future">Looking Ahead</h2>
            <p className={styles.sub}>Building a More Comfortable Future</p>
            <p>OrthoBedroom began with a focus on British-made mattresses, but our long-term ambition extends beyond mattress retailing.</p>
            <p>We aspire to develop a broader range of carefully selected products that contribute to comfortable bedrooms, restful spaces and practical everyday living.</p>
            <p>As we grow, our priorities will remain consistent: thoughtful product selection, transparent information, accessible quality and dependable customer care.</p>
            <p>We believe long-term success is not measured simply by the number of products we offer, but by the trust we earn and the value we provide to our customers.</p>
            <p><strong>Our journey is built around a simple belief: better everyday living begins with thoughtful choices.</strong></p>
          </section>

          {/* 10 Company information */}
          <section className={`${styles.section} ${styles.panel}`} aria-labelledby="about-company" style={{ marginTop: 32 }}>
            <h2 id="about-company">Company Information</h2>
            <p>OrthoBedroom is operated by THEQUALITYPRODUCTS LTD, a company registered in England and Wales.</p>
            <dl className={styles.facts}>
              {FACTS.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <p className={styles.small}>The registered office is provided for company identification purposes and is not a retail showroom.</p>
          </section>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </main>
      <SiteFooter />
    </>
  );
}
