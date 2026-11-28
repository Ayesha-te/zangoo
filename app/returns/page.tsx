import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import { CONTACT_EMAIL, WHATSAPP_LINK } from "@/app/data/policies";
import styles from "@/app/components/site/infoPage.module.css";

// Client copy: OrthoBedroom_Returns_Content_V6 + wireframe V6 (28/11/2026). No public return address (by design).
export const metadata: Metadata = {
  title: "Returns & Refunds | 30-Day Returns | OrthoBedroom",
  description: "Learn about OrthoBedroom’s 30-day mattress and furniture returns policy, return delivery costs, eligibility, refunds and how to arrange a return.",
  alternates: { canonical: "/returns/" },
};

const STEPS = [
  { title: "Contact Us", text: "Send your order number and return request by WhatsApp or email." },
  { title: "Receive Return Instructions", text: "We will provide the appropriate return address and explain the applicable conditions." },
  { title: "Prepare Your Item", text: "Keep the item clean and dry, and pack it securely in its original protective packaging for the voluntary guarantee." },
  { title: "Arrange Return Delivery", text: "For change-of-mind returns under our extended policy, arrange and pay for suitable transport. Ensure receipt within 30 calendar days of delivery and keep proof of dispatch and delivery." },
  { title: "Receive Your Refund", text: "For eligible returns under our extended guarantee, we will refund the purchase price to your original payment method following receipt and inspection. Statutory refunds follow the applicable legal timescales." },
];

export default function ReturnsPage() {
  return (
    <>
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Returns & Refunds" }]} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <header className={styles.heroLight}>
            <h1>Returns &amp; Refunds</h1>
          </header>

          <section className={styles.section} aria-labelledby="returns-guarantee">
            <div className={styles.panel}>
              <h2 id="returns-guarantee">30-Day No-Quibble Money-Back Guarantee</h2>
              <p>
                At OrthoBedroom, we want you to shop online with confidence. In addition to your statutory cancellation rights, we offer an extended 30-day
                returns policy across all our products, subject to the conditions below.
              </p>
              <ul className={styles.list}>
                <li>For our voluntary guarantee, products must be unused, unassembled, undamaged and in their original packaging, except as expressly permitted under the product-specific conditions below.</li>
                <li>Keep products clean and dry, and retain all original packaging and protective materials until you are satisfied with your purchase.</li>
                <li>Contact us promptly for return instructions. We will provide the appropriate return address when you request a return.</li>
                <li>Under our extended policy, your item must reach the return address within 30 calendar days of the original delivery date. A request or dispatch alone is not sufficient.</li>
              </ul>
              <p className={styles.small} style={{ marginTop: 12 }}>Our extended returns policy does not restrict, replace or affect your statutory consumer rights.</p>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="returns-costs">
            <div className={styles.warning}>
              <h2 id="returns-costs">Return Delivery Costs &amp; Customer Responsibility</h2>
              <p className={styles.warningStrong}>
                Customers are responsible for arranging and paying the full cost of return delivery for change-of-mind returns under our extended 30-day policy.
              </p>
              <p>
                As a guide, return transport within London is estimated to cost up to £100 in typical circumstances. Actual costs depend on the size, weight,
                courier and delivery speed selected and may be higher.
              </p>
              <p>
                You are responsible for securely packaging your items, arranging suitable transport and ensuring they arrive safely in the condition in which
                they were delivered. You may be responsible for loss or damage during transport arranged by you, subject to your statutory rights. We recommend
                a tracked, appropriately insured service and keeping proof of dispatch and delivery.
              </p>
              <p>These conditions apply to our voluntary policy only and do not apply where we are legally responsible for return costs.</p>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="returns-products">
            <h2 id="returns-products">Product-Specific Return Conditions</h2>
            <div className={styles.cards3}>
              <article className={styles.card}>
                <h3>Mattresses</h3>
                <p>
                  If you are unsure whether you will keep your mattress, leave it sealed in its original packaging. For hygiene reasons, our voluntary
                  change-of-mind guarantee covers only unused mattresses that remain sealed in their original packaging. If opened, contact us for guidance;
                  your statutory rights remain unaffected.
                </p>
              </article>
              <article className={styles.card}>
                <h3>Dining Chairs</h3>
                <p>Please assemble only one chair to check suitability. If more than one is assembled, the set is ineligible under our voluntary change-of-mind guarantee.</p>
              </article>
              <article className={styles.card}>
                <h3>Dining Tables</h3>
                <p>
                  Take care during assembly to avoid scratches or damage. When repacking, refit all original corner and edge protectors. Careful inspection
                  through assembly is permitted under this guarantee, provided the table is unused, undamaged and disassembled for return.
                </p>
              </article>
            </div>
          </section>

          <section className={styles.section} aria-labelledby="returns-how">
            <h2 id="returns-how">How to Arrange a Return</h2>
            <ol className={styles.steps}>
              {STEPS.map((step, index) => (
                <li key={step.title}>
                  <span className={styles.stepNum} aria-hidden="true">{index + 1}</span>
                  <h3>Step {index + 1} – {step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className={styles.section} aria-labelledby="returns-faulty">
            <div className={styles.alert}>
              <h2 id="returns-faulty">Faulty, Damaged or Incorrect Products</h2>
              <p>
                If a product arrives faulty, damaged, incorrect or not as described, contact us so we can assist and arrange an appropriate resolution.
                OrthoBedroom will cover reasonable return delivery costs for these products. Where possible, provide your order number, a description of the
                issue and photographs; photographs are not a condition of your legal rights.
              </p>
              <p>You may be entitled to reject faulty goods within 30 days and to other statutory remedies afterwards. Our voluntary change-of-mind conditions do not limit these rights.</p>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.cards2} style={{ marginTop: 0 }}>
              <article className={styles.card} aria-labelledby="returns-note">
                <h2 id="returns-note">Please Note</h2>
                <ul className={styles.list}>
                  <li>The 30-day receipt deadline applies only to our extended guarantee; statutory cancellation and return deadlines are unaffected.</li>
                  <li>
                    Products that do not meet our voluntary return conditions may be ineligible under the guarantee. If original packaging has been opened or is
                    unavailable, contact us for guidance. For statutory returns, suitable protective alternative packaging may be used; where lawful, deductions
                    reflect actual loss in value due to handling beyond reasonable inspection.
                  </li>
                  <li>Our 30-day money-back guarantee is not a mattress sleep trial.</li>
                </ul>
              </article>
              <article className={styles.card} aria-labelledby="returns-rights">
                <h2 id="returns-rights">Refunds &amp; Your Statutory Rights</h2>
                <p>
                  Our extended returns policy is additional to your rights under UK consumer law. Statutory refunds will be issued within the legal deadline,
                  including any original delivery charges required by law. Nothing in this policy limits your right to cancel or other statutory remedies.
                  Please see our Terms &amp; Conditions for full cancellation information.
                </p>
              </article>
            </div>
          </section>

          <section className={styles.help} aria-labelledby="returns-help">
            <h2 id="returns-help">Need Help with a Return?</h2>
            <p>Our customer support team is here to help. Contact us by WhatsApp or email with your order details.</p>
            <div className={styles.helpLinks}>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a href={`mailto:${CONTACT_EMAIL}?subject=Return%20request`}>Email us</a>
              <Link href="/contact/">Contact Customer Support</Link>
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
