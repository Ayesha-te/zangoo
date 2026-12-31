"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { diningProductHref, seatsLabel, type DiningCard } from "@/app/data/diningCards";
import { FavoriteButton } from "@/app/components/favorites/FavoriteButton";
import collections from "@/app/collections/collections.module.css";
import styles from "./dining.module.css";

type FilterKey = "seats" | "shape" | "tabletop" | "spaceSaving";
type Selection = Record<FilterKey, string[]>;

const EMPTY: Selection = { seats: [], shape: [], tabletop: [], spaceSaving: [] };

const GROUPS: Array<{ key: FilterKey; title: string; options: string[] }> = [
  { key: "seats", title: "Seats", options: ["2 Seater", "4 Seater", "6 Seater"] },
  { key: "shape", title: "Table Shape", options: ["Round", "Rectangular"] },
  { key: "tabletop", title: "Tabletop", options: ["Wood & Wood Effect", "Ceramic", "Glass", "Marble Effect & Stone"] },
  { key: "spaceSaving", title: "Space-Saving", options: ["Extending", "Folding & Drop Leaf"] },
];

function matches(product: DiningCard, key: FilterKey, value: string) {
  if (key === "seats") return product.seats.includes(Number.parseInt(value, 10));
  return product[key] === value;
}

/** Dining sets listing in the mattress listing layout: filters on the left, product cards on the right. */
export function DiningCatalog({ products, children }: { products: DiningCard[]; children?: ReactNode }) {
  const [selected, setSelected] = useState<Selection>(EMPTY);
  // Phones edit a draft until "Apply Filters" (as on the mattress listing).
  const [draft, setDraft] = useState<Selection | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "name">("featured");

  useEffect(() => {
    const query = window.matchMedia("(max-width: 1024px)");
    const update = () => setIsMobile(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        setDraft(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const shown = isMobile ? draft ?? selected : selected;
  const toggle = (key: FilterKey, value: string) => {
    const update = (current: Selection) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((entry) => entry !== value) : [...current[key], value],
    });
    if (isMobile) setDraft((current) => update(current ?? selected));
    else setSelected(update);
  };
  const clearAll = () => {
    setDraft(isMobile ? EMPTY : null);
    setSelected(EMPTY);
  };
  const closePanel = () => {
    setIsOpen(false);
    setDraft(null);
  };
  const hasSelection = Object.values(shown).some((values) => values.length > 0);

  const filtered = useMemo(() => {
    const list = products.filter((product) =>
      (Object.keys(selected) as FilterKey[]).every((key) => selected[key].length === 0 || selected[key].some((value) => matches(product, key, value))),
    );
    return sortBy === "name" ? [...list].sort((a, b) => a.shortName.localeCompare(b.shortName)) : list;
  }, [products, selected, sortBy]);

  return (
    <div className={collections.mattressLayout}>
      <button type="button" className={collections.filterTrigger} onClick={() => setIsOpen(true)}>
        <span aria-hidden="true">&#9776;</span>
        Filter
      </button>

      <div className={collections.filterSidebarRail}>
        <aside className={isOpen ? `${collections.filterSidebar} ${collections.filterSidebarOpen}` : collections.filterSidebar} aria-label="Dining set filters">
          <div className={collections.filterHead}>
            <strong>Filter by</strong>
            <div className={collections.filterHeadActions}>
              <button type="button" className={collections.filterHeadClear} onClick={clearAll}>
                Clear all
              </button>
              <button type="button" className={collections.filterCloseBtn} onClick={closePanel} aria-label="Close filters">
                &times;
              </button>
            </div>
          </div>

          {GROUPS.map((group) => (
            <div className={collections.filterGroup} key={group.key}>
              <strong>{group.title}</strong>
              {group.options.map((option) => (
                <label className={collections.filterOption} key={option}>
                  <input type="checkbox" checked={shown[group.key].includes(option)} onChange={() => toggle(group.key, option)} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          ))}

          <button type="button" className={collections.filterClearBtn} onClick={clearAll}>
            Clear all
          </button>

          <div className={collections.helpBox}>
            <strong>Need help choosing?</strong>
            <p>Message us on WhatsApp for prices, colours and availability.</p>
            <a href="https://wa.me/447830376489" target="_blank" rel="noopener noreferrer">Contact Us</a>
          </div>

          {hasSelection || draft ? (
            <button
              type="button"
              className={collections.filterApplyBtn}
              onClick={() => {
                if (isMobile && draft) setSelected(draft);
                closePanel();
              }}
            >
              Apply Filters
            </button>
          ) : null}
        </aside>
      </div>

      <section className={collections.mattressResults} aria-label="Dining set results">
        <p className={collections.mattressCount}>
          <strong>{filtered.length} Dining Sets</strong>
        </p>

        <div className={collections.mattressToolbar}>
          <div className={collections.mattressToolbarActions}>
            <label>
              Sort by:
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)}>
                <option value="featured">Featured</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
          </div>
        </div>

        <div className={collections.mattressGrid}>
          {filtered.map((product) => {
            const seats = seatsLabel(product.seats);
            return (
              <article className={collections.mattressCard} key={product.slug}>
                <div className={collections.mattressCardBody}>
                  <span className={collections.mattressImage}>
                    <img src={product.image} alt={product.imageAlt} loading="lazy" />
                    <span className={collections.saleBadge} style={{ backgroundColor: "var(--navy)" }}>Coming Soon</span>
                    <FavoriteButton
                      className={collections.heartBadge}
                      activeClassName={collections.heartBadgeActive}
                      item={{ slug: product.slug, name: product.shortName, href: diningProductHref(product.slug), image: product.image, price: "Price coming soon" }}
                    />
                  </span>
                  <span className={collections.mattressInfo}>
                    <strong>
                      <Link className={collections.titleLink} href={diningProductHref(product.slug)}>{product.shortName}</Link>
                    </strong>
                    <span className={collections.mattressFeel}>{seats ? `${seats[0].toUpperCase()}${seats.slice(1)} dining set` : "Dining set"}</span>
                    <span className={collections.mattressSpecs}>
                      <span><span aria-hidden="true">▧</span>{product.cardSize}</span>
                      <span><span aria-hidden="true">✣</span>{product.cardMaterial}</span>
                      {product.shape ? <span><span aria-hidden="true">◇</span>{product.shape} table</span> : null}
                      {product.spaceSaving ? <span><span aria-hidden="true">↻</span>{product.spaceSaving}</span> : null}
                    </span>
                    <span className={collections.mattressPrice}>Price coming soon</span>
                    <Link className={collections.mattressButton} href={diningProductHref(product.slug)}>
                      View Dining Set
                    </Link>
                  </span>
                </div>
              </article>
            );
          })}
          {filtered.length === 0 ? <p role="status">No dining sets match the selected filters. Try clearing a filter to see more results.</p> : null}
        </div>
      </section>

      {children ? (
        <section className={collections.categorySupportGrid} aria-label="Dining set information">
          {children}
        </section>
      ) : null}
    </div>
  );
}
