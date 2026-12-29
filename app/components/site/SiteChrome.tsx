"use client";

import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LIVE_COLLECTIONS, LIVE_GROUP_HREFS, collectionCategories, footerMainLinks, footerSocialLinks, navLinks } from "@/app/data/home";
import { useFavorites } from "@/app/components/favorites/FavoritesProvider";
import { CartPreview } from "@/app/components/cart/CartPreview";
import { NavSearch } from "@/app/components/site/NavSearch";
import { subscribeToNewsletter, type WelcomeCode } from "@/app/lib/newsletter";
import { emailDomainAcceptsMail, emailError, emailSuggestion } from "@/app/lib/validation";
import { WelcomeCodeCard } from "@/app/components/site/WelcomeCodeCard";
import { STORAGE_KEYS, readStorage, writeStorage } from "@/app/utils/browserStorage";

const pendingSectionKey = STORAGE_KEYS.pendingSection;
const whatsappHref = "https://wa.me/447830376489";
// Browser-tab titles for the homepage sections the header links scroll to.
const sectionTitles: Record<string, string> = {
  "#blog": "Blog | OrthoBedroom",
  "#faq": "FAQ | OrthoBedroom",
  "#contact": "Contact | OrthoBedroom",
};

function SocialIcon({ label }: { label: string }) {
  if (label === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="4" y="4" width="16" height="16" rx="5" />
        <circle cx="12" cy="12" r="3.5" />
        <path d="M17.5 6.8h.1" />
      </svg>
    );
  }

  if (label === "Pinterest") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="8" />
        <path d="M10.5 20 12 13m0 0c-2.2-.4-2.6-2.1-2.1-3.5.6-1.7 2.2-2.5 4-1.9 1.7.6 2.4 2.3 1.8 4-.5 1.7-1.9 2.7-3.7 1.4Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v4h4v-4h3l1-4h-4V9c0-.6.4-1 1-1Z" />
    </svg>
  );
}

function homeHref(href: string) {
  if (href === "#") return "/";
  if (href.startsWith("#")) return "/";
  return href;
}

function navHref(href: string, isHome: boolean) {
  if (href.startsWith("#")) return "/";
  return homeHref(href);
}

function sectionIdFromHref(href: string) {
  return href.startsWith("#") && href.length > 1 ? href.slice(1) : null;
}

function observedSectionId(href: string) {
  if (href === "/collections/") return "collections";
  return sectionIdFromHref(href);
}

const ANNOUNCEMENTS = [
  "Winter mattress sale now live",
  "Free delivery on all orders",
  "0% interest-free finance available",
  "Made in the UK",
  "1-year guarantee",
];

export function SiteHeader() {
  const { favorites } = useFavorites();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [openMobileCategory, setOpenMobileCategory] = useState<string | null>(null);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const [openDesktopCategory, setOpenDesktopCategory] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTop, setSearchTop] = useState(0);
  const navRef = useRef<HTMLElement>(null);
  const searchToggleRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hoverOpenedAt = useRef(0);

  const measureSearchTop = () => {
    const bottom = navRef.current?.getBoundingClientRect().bottom;
    if (bottom) setSearchTop(Math.round(bottom));
  };

  const openSearch = () => {
    // flushSync makes the panel focusable before focus() so mobile Safari opens the keyboard.
    flushSync(() => {
      measureSearchTop();
      setMenuOpen(false);
      setSearchOpen(true);
    });
    searchInputRef.current?.focus({ preventScroll: true });
  };

  const closeSearch = (returnFocus = true) => {
    setSearchOpen(false);
    if (returnFocus) searchToggleRef.current?.focus({ preventScroll: true });
  };

  // Close search whenever the route changes.
  const [searchPathname, setSearchPathname] = useState(pathname);
  if (searchPathname !== pathname) {
    setSearchPathname(pathname);
    setSearchOpen(false);
  }

  useEffect(() => {
    if (!searchOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };
    const onResize = () => measureSearchTop();
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      document.body.style.overflow = "";
    };
  }, [searchOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 901px)");
    const closeDesktopMenu = () => {
      if (desktopQuery.matches) setMenuOpen(false);
    };

    closeDesktopMenu();
    desktopQuery.addEventListener("change", closeDesktopMenu);
    return () => desktopQuery.removeEventListener("change", closeDesktopMenu);
  }, []);

  useEffect(() => {
    if (!isHome) {
      return;
    }

    let frame = 0;
    const sectionLinks = navLinks.filter((link) => observedSectionId(link.href));

    const updateActiveSection = () => {
      frame = 0;

      if (window.scrollY < 160) {
        setActiveHref("#");
        return;
      }

      const activationLine = Math.min(window.innerHeight * 0.34, 300);
      const current = sectionLinks.reduce(
        (active, link) => {
          const id = observedSectionId(link.href);
          const section = id ? document.getElementById(id) : null;
          if (!section) return active;

          const top = section.getBoundingClientRect().top;
          return top <= activationLine && top > active.top ? { href: link.href, top } : active;
        },
        { href: "#", top: Number.NEGATIVE_INFINITY },
      );

      setActiveHref(current.href);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    if (!isHome) return;

    const pendingHref = readStorage(pendingSectionKey, "session");
    if (!pendingHref) return;

    writeStorage(pendingSectionKey, null, "session");

    if (pendingHref === "#") {
      window.history.replaceState(null, "", "/");
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "auto" });
        setActiveHref("#");
      });
      return;
    }

    const id = observedSectionId(pendingHref);
    if (!id) return;

    window.history.replaceState(null, "", "/");
    let attempts = 0;
    const scrollWhenReady = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: "auto", block: "start" });
        setActiveHref(pendingHref);
        return;
      }

      attempts += 1;
      if (attempts < 12) window.setTimeout(scrollWhenReady, 50);
    };

    window.requestAnimationFrame(scrollWhenReady);
  }, [isHome]);

  // On the homepage, the tab title follows the section in view (Blog, FAQ, Contact), and returns to the page's own
  // title elsewhere.
  const homeTitleRef = useRef<string | null>(null);
  useEffect(() => {
    if (!isHome) {
      // Other pages set their own title (Next.js metadata); remember the homepage one afresh next time.
      homeTitleRef.current = null;
      return;
    }
    homeTitleRef.current ??= document.title;
    document.title = sectionTitles[activeHref] ?? homeTitleRef.current;
  }, [isHome, activeHref]);

  function onHomeHashClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setMenuOpen(false);

    if (!href.startsWith("#")) return;

    event.preventDefault();

    if (!isHome) {
      writeStorage(pendingSectionKey, href, "session");
      window.location.assign("/");
      return;
    }

    if (href === "#") {
      window.history.replaceState(null, "", "/");
      setActiveHref("#");
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }

    const id = sectionIdFromHref(href);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    window.history.replaceState(null, "", "/");
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveHref(href);
  }

  return (
    <header>
      <nav ref={navRef} className={`nav${scrolled || searchOpen ? " up" : ""}`} aria-label="Main navigation">
        <div className="announce-bar" aria-label="Store announcements">
          {/* Continuous right-to-left ticker (client, 17/11/2026). The list is repeated so the loop has no gap;
              the copies are hidden from screen readers. */}
          <div className="announce-ticker">
            {[0, 1].map((copy) => (
              <ul className="announce-run" aria-hidden={copy === 1 ? true : undefined} key={copy}>
                {ANNOUNCEMENTS.map((text) => <li key={text}>{text}</li>)}
              </ul>
            ))}
          </div>
        </div>
        <div className="nav-in">
          <Link href="/" className="nav-logo" aria-label="OrthoBedroom.co.uk home">
            <img src="/logo-orthobedroom.webp" alt="OrthoBedroom.co.uk – Sleep Better. Live Healthier." width="640" height="221" />
          </Link>
          <ul className="nav-links" role="list">
            {navLinks.map((link) => {
              const active =
                link.href === "/collections/"
                  ? pathname.startsWith("/collections") || (isHome && activeHref === "/collections/")
                  : link.href === "/reviews/"
                    ? pathname.startsWith("/reviews")
                    : isHome && activeHref === link.href;
              const hasMegaMenu = link.label === "Collections";
              const desktopCategory = collectionCategories.find((item) => item.label === openDesktopCategory);

              return (
                <li className={hasMegaMenu ? "nav-item has-mega" : "nav-item"} key={link.label}>
                  <Link
                    href={navHref(link.href, isHome)}
                    className={active ? "act" : undefined}
                    aria-current={active ? "page" : undefined}
                    onClick={(event) => onHomeHashClick(event, link.href)}
                  >
                    {link.label}
                  </Link>
                  {hasMegaMenu ? (
                    <div className="mega-menu" aria-label="Collection subcategories">
                      <div className="mega-panel">
                        <div className="mega-intro">
                          <span>SHOP MATTRESSES</span>
                          <strong>Explore Mattress Collections</strong>
                          <p>Browse our UK-made orthopaedic mattress range by firmness, size and construction, with medium-to-firm, firm and extra-firm options available online.</p>
                        </div>
                        <ul className="mega-links" role="list">
                          {collectionCategories.map((item) => (
                            <li
                              className={`mega-category${openDesktopCategory === item.label ? " open" : ""}${!LIVE_COLLECTIONS.includes(item.label) ? " is-disabled" : ""}`}
                              key={item.label}
                              onMouseEnter={() => LIVE_COLLECTIONS.includes(item.label) && setOpenDesktopCategory(item.label)}
                              onFocus={() => LIVE_COLLECTIONS.includes(item.label) && setOpenDesktopCategory(item.label)}
                            >
                              {LIVE_COLLECTIONS.includes(item.label) ? (
                                <Link className="mega-link" href={item.href}>
                                  <span className="mega-link-copy">
                                    <strong>{item.label}</strong>
                                    <small>{item.groups.map((group) => group.label).join(", ")}</small>
                                  </span>
                                  <em className="mega-link-badge is-active">{item.badge}</em>
                                </Link>
                              ) : (
                                <button type="button" className="mega-link" disabled>
                                  <span className="mega-link-copy">
                                    <strong>{item.label}</strong>
                                    <small>{item.groups.map((group) => group.label).join(", ")}</small>
                                  </span>
                                  <em className="mega-link-badge">{item.badge}</em>
                                </button>
                              )}
                            </li>
                          ))}
                        </ul>
                        <div
                          className={`mega-products-panel${desktopCategory ? "" : " is-empty"}`}
                          aria-label={desktopCategory ? `${desktopCategory.label} subcategories` : "Subcategory instructions"}
                        >
                          {desktopCategory ? (
                            <>
                              <ul className="mega-products" role="list">
                                {desktopCategory.groups.map((group) => (
                                  <li className={`mega-product-group${LIVE_GROUP_HREFS.includes(group.href) ? "" : " is-disabled"}`} key={group.label}>
                                    {LIVE_GROUP_HREFS.includes(group.href) ? (
                                      <Link href={group.href}>{group.label}</Link>
                                    ) : (
                                      <>
                                        {/* Future route retained for launch: <Link href={group.href}>{group.label}</Link> */}
                                        <span aria-disabled="true">{group.label}</span>
                                      </>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            </>
                          ) : (
                            <p className="mega-products-hint">Hover over or select a room to view its subcategories.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <div className="nav-tools" aria-label="Shopping tools">
            <button
              ref={searchToggleRef}
              type="button"
              className={`nav-search-toggle${searchOpen ? " is-active" : ""}`}
              aria-label={searchOpen ? "Close search" : "Search"}
              aria-expanded={searchOpen}
              onClick={() => (searchOpen ? closeSearch(false) : openSearch())}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 21-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" /></svg>
            </button>
            <Link href="/account/" aria-label="Account">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 21a8 8 0 0 0-16 0m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" /></svg>
            </Link>
            <Link href="/wishlist/" className="nav-wishlist" aria-label={`Favourite items, ${favorites.length} saved`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1Z" /></svg>
              {favorites.length ? <span className="nav-wishlist-count">{favorites.length}</span> : null}
            </Link>
            <CartPreview />
          </div>
          <button
            className="hbg"
            aria-expanded={menuOpen}
            aria-controls="mob"
            aria-label="Toggle menu"
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setMenuOpen((open) => !open);
            }}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        <div className="site-trust-bar" aria-label="OrthoBedroom.co.uk trust benefits">
          <div className="site-trust-bar-in" role="list">
            <span role="listitem"><img src="/flags/gb.svg" alt="" width="18" height="12" className="trust-flag" /> Made in the UK</span>
            <span role="listitem">🚚 Free Delivery</span>
            <span role="listitem">💳 0% Interest-Free Finance</span>
            <span role="listitem">🛡️ 1-Year Guarantee</span>
            <span role="listitem">🌱 FSC Certified &amp; Carbon Neutral</span>
          </div>
        </div>
      </nav>
      <div className={`mob-menu${menuOpen ? " open" : ""}`} id="mob" aria-hidden={!menuOpen} aria-label="Mobile navigation">
        <ul className="mob-links" role="list">
          {navLinks.map((link) => {
            const active =
              link.href === "/collections/"
                ? pathname.startsWith("/collections") || (isHome && activeHref === "/collections/")
                : link.href === "/reviews/"
                  ? pathname.startsWith("/reviews")
                  : isHome && activeHref === link.href;
            const hasCollections = link.label === "Collections";

            return (
              <li key={link.label}>
                <Link
                  href={navHref(link.href, isHome)}
                  className={active ? "act" : undefined}
                  aria-current={active ? "page" : undefined}
                  onClick={(event) => onHomeHashClick(event, link.href)}
                >
                  {link.label}
                </Link>
                {hasCollections ? (
                  <ul className="mob-sub-links" role="list" aria-label="Collection subcategories">
                    {collectionCategories.map((item) => (
                      <li
                        className={`mob-category-card${LIVE_COLLECTIONS.includes(item.label) ? "" : " is-disabled"}${openMobileCategory === item.label ? " is-open" : ""}`}
                        key={item.label}
                      >
                        <div className="mob-category-btn">
                          <Link
                            href={item.href}
                            className="mob-category-label"
                            aria-disabled={!LIVE_COLLECTIONS.includes(item.label)}
                            onClick={(event) => {
                              if (!LIVE_COLLECTIONS.includes(item.label)) event.preventDefault();
                              else setMenuOpen(false);
                            }}
                          >
                            {item.label}
                            <span className="mob-category-go" aria-hidden="true">&rsaquo;</span>
                          </Link>
                          <button
                            className="mob-category-meta"
                            type="button"
                            disabled={!LIVE_COLLECTIONS.includes(item.label)}
                            aria-label={`Toggle ${item.label} subcategories`}
                            aria-expanded={openMobileCategory === item.label}
                            onPointerEnter={(event) => {
                              // Mouse users: hovering the badge opens the subcategories (touch taps toggle instead).
                              if (event.pointerType !== "mouse" || !LIVE_COLLECTIONS.includes(item.label) || openMobileCategory === item.label) return;
                              hoverOpenedAt.current = Date.now();
                              setOpenMobileCategory(item.label);
                              setOpenMobileGroup(null);
                            }}
                            onClick={() => {
                              // Ignore the click that immediately follows a hover-open, so it doesn't snap shut.
                              if (Date.now() - hoverOpenedAt.current < 600) return;
                              setOpenMobileCategory((current) => (current === item.label ? null : item.label));
                              setOpenMobileGroup(null);
                            }}
                          >
                            <em className={LIVE_COLLECTIONS.includes(item.label) ? "is-active" : undefined}>
                              {item.badge}
                              {LIVE_COLLECTIONS.includes(item.label) ? (
                                <svg className="mob-category-chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 9 6 6 6-6" /></svg>
                              ) : null}
                            </em>
                          </button>
                        </div>
                        {openMobileCategory === item.label ? (
                          <ul className="mob-product-links" role="list" aria-label={`${item.label} products`}>
                            {item.groups.map((group) => {
                              const isLiveGroup = LIVE_GROUP_HREFS.includes(group.href);
                              return (
                                <li className={isLiveGroup ? undefined : "is-disabled"} key={group.label}>
                                  {isLiveGroup ? (
                                    <Link href={group.href} onClick={() => setMenuOpen(false)}>{group.label}</Link>
                                  ) : (
                                    <>
                                      {/* Future route retained for launch: <Link href={group.href}>{group.label}</Link> */}
                                      <span aria-disabled="true">{group.label}</span>
                                    </>
                                  )}
                              </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
        <a href={whatsappHref} className="mob-consult-link" target="_blank" rel="noopener noreferrer">
          Book a free consultation
        </a>
      </div>
      <NavSearch open={searchOpen} top={searchTop} inputRef={searchInputRef} onClose={() => closeSearch()} />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer role="contentinfo">
      <div className="foot-in">
        <div className="foot-brand">
          <Link href="/" className="foot-logo" aria-label="OrthoBedroom.co.uk home">
            <img src="/logo-orthobedroom.webp" alt="OrthoBedroom.co.uk – Sleep Better. Live Healthier." width="640" height="221" loading="lazy" />
          </Link>
          <p>Shop UK-made orthopaedic mattresses online, with medium-to-firm, firm and extra-firm options in single, double and king sizes. More furniture collections are coming soon.</p>
          <div className="foot-social" aria-label="Social links">
            {footerSocialLinks.map((link) => (
              <a href={link.href} target="_blank" rel="noopener noreferrer" key={link.label} aria-label={link.label}>
                <SocialIcon label={link.label} />
              </a>
            ))}
          </div>
        </div>
        <nav className="foot-main-nav" aria-label="Footer main navigation">
          <h2>Main Menu</h2>
          <ul className="foot-links" role="list">
            {footerMainLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="foot-support-nav" aria-label="Footer support navigation">
          <h2>Support</h2>
          <ul className="foot-links" role="list">
            <li>
              <Link href="/delivery/">Delivery Information</Link>
            </li>
            <li>
              <Link href="/returns/">Returns &amp; Refunds</Link>
            </li>
            <li>
              <Link href="/contact/">Contact Support</Link>
            </li>
            <li>
              <Link href="/sitemap/">Sitemap</Link>
            </li>
          </ul>
        </nav>
        <FooterNewsletter />
        {/* Company details (client, 22/11/2026): OrthoBedroom is run by The Quality Products Ltd. */}
        <div className="foot-copy foot-company">
          <p className="foot-company-name">The Quality Products Ltd</p>
          <p>Registered Office: 88 High Street, Cheltenham, England, GL50 1EG</p>
          <p>
            Company Number: 12728828 <span aria-hidden="true">|</span> Email: <a href="mailto:info@tqpl.co.uk">info@tqpl.co.uk</a>
          </p>
          <p className="foot-company-copy">&copy; 2020 - {new Date().getFullYear()} The Quality Products Ltd (TQPL). All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <ol>
        <li>
          <Link href="/">Home</Link>
        </li>
        {items.map((item) => (
          <li key={item.label}>
            {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Footer sign-up: double opt-in; the confirmation email leads to the welcome code (see app/lib/newsletter.ts). */
function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<{ state: "idle" | "sending" | "done" | "error" | "invalid"; message?: string; welcome?: WelcomeCode }>({ state: "idle" });

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const website = String(new FormData(event.currentTarget).get("website") ?? "");
    // Check the address here first: clear message + red field instead of a technical error later.
    const problem = emailError(email);
    if (problem) {
      const suggestion = emailSuggestion(email);
      setStatus({ state: "invalid", message: suggestion ? `Please check your email address. Did you mean ${suggestion}?` : problem });
      return;
    }
    setStatus({ state: "sending" });
    if ((await emailDomainAcceptsMail(email)) === false) {
      setStatus({ state: "invalid", message: "This email address can't receive emails. Please check it for typos." });
      return;
    }
    const result = await subscribeToNewsletter({ email, website });
    setStatus({ state: result.ok ? "done" : "error", message: result.message, welcome: result.welcome });
    if (result.ok) setEmail("");
  }

  return (
    <form className="foot-newsletter" aria-label="Footer newsletter sign-up" onSubmit={onSubmit}>
      <h2>Newsletter</h2>
      <p>Sign up for 10% off your first order, plus mattress offers, new product updates and practical buying guides.</p>
      <label>
        <span>Email address</span>
        <input
          type="email"
          placeholder="you@example.com"
          required
          maxLength={80}
          value={email}
          aria-invalid={status.state === "invalid"}
          aria-describedby="foot-newsletter-message"
          onChange={(event) => {
            setEmail(event.target.value.slice(0, 80));
            if (status.state === "invalid") setStatus({ state: "idle" });
          }}
        />
      </label>
      {/* Honeypot: hidden from people, filled by bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
      <button type="submit" disabled={status.state === "sending"}>{status.state === "sending" ? "Sending…" : "Subscribe"}</button>
      {status.message ? (
        <p id="foot-newsletter-message" className={status.state === "error" || status.state === "invalid" ? "foot-newsletter-error" : "foot-newsletter-done"} role={status.state === "invalid" || status.state === "error" ? "alert" : "status"}>
          {status.message}
        </p>
      ) : null}
      {status.welcome ? <WelcomeCodeCard welcome={status.welcome} tone="dark" /> : null}
    </form>
  );
}
