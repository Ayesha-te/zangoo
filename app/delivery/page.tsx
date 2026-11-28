import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, SiteFooter, SiteHeader } from "@/app/components/site/SiteChrome";
import { FaqAccordion } from "@/app/components/site/FaqAccordion";
import { CONTACT_EMAIL, WHATSAPP_LINK } from "@/app/data/policies";
import styles from "@/app/components/site/infoPage.module.css";

// Client copy: OrthoBedroom_Delivery_Content_V2 + wireframe V2 (28/11/2026).
export const metadata: Metadata = {
  title: "Free Mattress Delivery in London | OrthoBedroom",
  description: "Shop UK-made orthopaedic and pocket sprung mattresses with free delivery across London within 14 working days. Explore our delivery service and terms.",
  alternates: { canonical: "/delivery/" },
};

const SERVICE = [
  { title: "Free London Delivery", text: "Free standard delivery across Greater London" },
  { title: "14 Working Days", text: "Delivery within 14 working days" },
  { title: "Doorstep Delivery", text: "Doorstep delivery, available on all mattress sizes" },
  { title: "Delivery Updates", text: "Delivery updates by phone, SMS or email" },
];

const STEPS = [
  { title: "Place Your Order", text: "Choose your preferred mattress and size, provide your delivery details and complete your order online." },
  { title: "Order Confirmation", text: "You will receive an order confirmation by email. Please check your order details, delivery address and contact information carefully." },
  { title: "Delivery Arrangements", text: "Your delivery will be arranged within 14 working days of placing your order. We or our delivery partner may contact you by phone, SMS or email regarding your delivery arrangements." },
  { title: "Prepare for Delivery", text: "Ensure that your property has suitable and safe access and that you or an authorised person will be available to receive your mattress." },
  { title: "Receive Your Mattress", text: "Your mattress will be delivered to your doorstep. A signature may be required depending on the delivery company’s procedures. Please check your mattress upon receipt and contact us if you notice any issues." },
];

const IMPORTANT = [
  "We offer free standard mattress delivery exclusively within Greater London.",
  "Orders are delivered within 14 working days of being placed.",
  "Our standard delivery service is to your doorstep only. Delivery to a room of your choice is not included.",
  "A signature may be required upon delivery, depending on the delivery company’s procedures.",
  "If you need to reschedule your delivery date, you must notify us at least two working days before your scheduled delivery.",
  "Any request to change your delivery address must be submitted at least one working day before your scheduled delivery. The new address must be within our London delivery area.",
  "Orders containing multiple mattresses may be delivered together or separately, depending on the delivery company’s arrangements. No additional delivery charges will apply as a result of separate deliveries.",
  "It is your responsibility to ensure suitable and safe access to your property.",
  "You must provide accurate and up-to-date contact details. You may be contacted by phone, SMS or email regarding your delivery.",
  "Please check your order confirmation email to ensure that your delivery address and order details are correct.",
  "If your property is difficult to locate or has restricted access, please provide clear delivery instructions in advance.",
  "If an unexpected delay occurs, we will inform you and provide an update on your delivery arrangements.",
];

const FAQS = [
  ["Do you offer free mattress delivery in London?", "Yes. OrthoBedroom offers free standard doorstep delivery on all mattresses across Greater London."],
  ["How long does it take to get a mattress delivered?", "We deliver mattresses within 14 working days of placing your order. Working days exclude Saturdays, Sundays and UK bank holidays."],
  ["Which areas of London do you deliver to?", "We deliver throughout Greater London, including Central, North, South, East and West London, without postcode-based exclusions within our service area. We do not deliver outside Greater London."],
  ["Will my mattress be delivered to my bedroom?", "No. Our free standard delivery service is to your doorstep only. Room-of-choice delivery is not included."],
  ["Can I change my delivery date or address?", "Yes. Requests to change your delivery date must be made at least two working days before your scheduled delivery. Address changes must be requested at least one working day before your scheduled delivery. Changes are subject to confirmation."],
  ["What happens if I miss my mattress delivery?", "If your delivery is unsuccessful due to circumstances attributable to you, a redelivery charge will apply, subject to applicable consumer rights. Please contact our customer support team to arrange another delivery."],
] as const;

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
};

export default function DeliveryPage() {
  return (
    <>
      <SiteHeader />
      <Breadcrumbs items={[{ label: "Delivery" }]} />
      <main className={styles.page}>
        <div className={styles.wrap}>
          <header className={styles.heroLight}>
            <h1>Free Mattress Delivery Across London</h1>
            <p>
              At OrthoBedroom, we make buying your new mattress online simple and convenient. We offer free standard delivery across Greater London on our
              range of UK-made orthopaedic and pocket sprung mattresses, with delivery within 14 working days of placing your order.
            </p>
            <p className={styles.exclusive}>Our delivery service is exclusively available within London. We do not deliver outside Greater London.</p>
          </header>

          <section className={styles.section} aria-labelledby="delivery-service">
            <h2 id="delivery-service" className={styles.center}>Our Delivery Service</h2>
            <p className={`${styles.sub} ${styles.center}`}>Enjoy free standard doorstep delivery across London, with no postcode-based exclusions within our service area.</p>
            <ul className={`${styles.cards4} ${styles.centerCards}`} role="list">
              {SERVICE.map((item, index) => (
                <li className={styles.card} key={item.title}>
                  <span className={styles.num}>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
            <p className={styles.note}>We deliver throughout Central, North, South, East and West London.</p>
            <p className={styles.note}>Please note that our standard delivery service is to your doorstep only. Room-of-choice delivery is not included.</p>
          </section>

          <section className={styles.section} aria-labelledby="delivery-steps">
            <h2 id="delivery-steps" className={styles.center}>How Our Mattress Delivery Works</h2>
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

          <section className={styles.section} aria-labelledby="delivery-important">
            <h2 id="delivery-important">Important Delivery Information</h2>
            <p>Please read the following information carefully to help ensure a smooth and convenient delivery experience.</p>
            <ul className={styles.list}>
              {IMPORTANT.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <div className={styles.warning} style={{ marginTop: 28 }}>
              <h3>Failed Delivery and Redelivery Charges</h3>
              <p className={styles.warningStrong}>
                If a delivery is unsuccessful due to circumstances attributable to the customer, a redelivery charge will apply, subject to applicable consumer rights.
              </p>
              <p>This may include circumstances where:</p>
              <ul className={styles.list}>
                <li>No one is available to receive the mattress at the agreed delivery time.</li>
                <li>An incorrect or incomplete delivery address has been provided.</li>
                <li>Suitable or safe access to the property has not been made available.</li>
                <li>The customer has not provided sufficient notice of changes to the agreed delivery arrangements, resulting in a failed delivery.</li>
              </ul>
              <p>Any applicable redelivery charge will be communicated before a new delivery is arranged.</p>
              <p>No redelivery charge will apply where the failed delivery is caused by OrthoBedroom or our delivery partner.</p>
            </div>
          </section>

          <section className={`${styles.section} ${styles.narrow}`} aria-labelledby="delivery-faq">
            <h2 id="delivery-faq" className={styles.center}>Frequently Asked Questions</h2>
            <div className={styles.faq}>
              <FaqAccordion faqs={FAQS} />
            </div>
          </section>

          <section className={styles.help} aria-labelledby="delivery-help">
            <h2 id="delivery-help">Need Help With Your Delivery?</h2>
            <p>If you have any questions about your mattress delivery, order status or delivery arrangements, please contact our customer support team via email or WhatsApp.</p>
            <div className={styles.helpLinks}>
              <a href={`mailto:${CONTACT_EMAIL}`}>Email us</a>
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <Link href="/returns/">Returns Policy</Link>
            </div>
            <p>For information about returning your mattress, please refer to our <Link href="/returns/">Returns Policy</Link>.</p>
            <p className={styles.small}>Nothing in this delivery policy affects your statutory consumer rights.</p>
          </section>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      </main>
      <SiteFooter />
    </>
  );
}
