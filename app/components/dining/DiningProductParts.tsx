"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { diningProductHref, seatsLabel, type DiningCard } from "@/app/data/diningCards";
import wireframe from "@/app/product-page-wireframe/productPageWireframe.module.css";
import styles from "./dining.module.css";

/** Product photo with click-to-zoom (same behaviour as the mattress pages). */
export function DiningGallery({ src, alt }: { src: string; alt: string }) {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  return (
    <div className={wireframe.galleryCard}>
      <div className={`${wireframe.media} ${styles.media}`}>
        <button type="button" className={wireframe.zoomTrigger} onClick={() => setZoomOpen(true)} aria-label="Zoom into product image">
          <img src={src} alt={alt} />
        </button>
      </div>
      {zoomOpen ? (
        <div className={wireframe.zoomOverlay} role="presentation" onClick={() => setZoomOpen(false)}>
          <button type="button" className={wireframe.zoomClose} aria-label="Close zoomed image" onClick={() => setZoomOpen(false)}>
            &times;
          </button>
          <img className={wireframe.zoomImage} src={src} alt={alt} onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </div>
  );
}

/** Product information accordion (first panel open), in the mattress page style. */
export function DiningAccordion({ items }: { items: Array<{ title: string; content: ReactNode }> }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className={wireframe.accordionCard} aria-label="Product information">
      {items.map((item, index) => {
        const isOpen = open === index;
        return (
          <div className={wireframe.accordionItem} key={item.title}>
            <button type="button" className={wireframe.accordionSummary} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : index)}>
              {item.title}
            </button>
            <div className={wireframe.accordionPanel} data-open={isOpen || undefined}>
              <div className={`${wireframe.accordionPanelInner} ${styles.panelText}`}>{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** "More Dining Sets" carousel. */
export function DiningRail({ title, products }: { title: string; products: DiningCard[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const titleId = `${title.toLowerCase().replace(/\s+/g, "-")}-title`;

  function scrollProducts(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(220, track.clientWidth * 0.78), behavior: "smooth" });
  }

  return (
    <section className={wireframe.rail} aria-labelledby={titleId}>
      <div className={wireframe.railHeader}>
        <h2 id={titleId}>{title}</h2>
        <div className={wireframe.railControls} aria-label={`${title} carousel controls`}>
          <button type="button" aria-label={`Previous ${title.toLowerCase()}`} onClick={() => scrollProducts(-1)}>
            &larr;
          </button>
          <button type="button" aria-label={`Next ${title.toLowerCase()}`} onClick={() => scrollProducts(1)}>
            &rarr;
          </button>
        </div>
      </div>
      <div className={wireframe.railTrack} ref={trackRef}>
        {products.map((item) => (
          <Link href={diningProductHref(item.slug)} key={item.slug}>
            <img src={item.image} alt={item.imageAlt} />
            <strong>{item.shortName}</strong>
            <small>{[seatsLabel(item.seats), item.cardSize].filter(Boolean).join(" · ")}</small>
            <span>Price coming soon</span>
            <em>View Details</em>
          </Link>
        ))}
      </div>
    </section>
  );
}
