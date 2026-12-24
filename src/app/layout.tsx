import type { Metadata } from "next";
import { Sora, Figtree } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ShopStatusBar from "@/components/ShopStatusBar";
import { site, locations, isClosedForSeason } from "@/data/site";
import { uniformDailySpan } from "@/data/shops";

/*
  Every page is rebuilt at least once an hour. A shop's winter closing can
  end on a named day (site.ts `reopens`), and the pages that never fetch
  anything (menu, about, catering, contact) would otherwise keep saying
  "closed for the season" until the next deploy.
*/
export const revalidate = 3600;

/**
 * Sora carries display sizes: geometric and slightly technical, which is the
 * compass side of the brand. Figtree carries body copy, which is the warm
 * side. Both are downloaded at build time by next/font, nothing is fetched
 * from a third party at runtime.
 */
const display = Sora({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700"],
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Homemade Ice Cream in Marshall and Battle Creek, MI`,
    template: `%s | ${site.name}`,
  },
  description: site.blurb,
  keywords: [
    "True North Ice Cream",
    "ice cream Marshall MI",
    "ice cream Battle Creek MI",
    "homemade ice cream Michigan",
    "ice cream cakes Marshall",
    "ice cream catering Michigan",
    "soft serve Marshall MI",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: site.url,
    siteName: site.name,
    title: `${site.name} | Homemade ice cream, made fresh daily`,
    description: site.blurb,
    /*
      Relative, so it resolves against metadataBase, their real domain. It was
      pinned to the pitch host during the pitch, because nothing was deployed
      on truenorthicecream.com then and a share showed no picture. From the
      DNS switch on, the domain serves this file itself. Between merging this
      and the switch, a share of the demo address shows no picture, which is
      the right trade now the demo is not being sent to anyone.
    */
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "True North Ice Cream",
      },
    ],
  },
  /*
    Card type only. A root twitter block carrying title/description/image is
    inherited by every sub-page, and a page overriding openGraph would still
    hand the homepage's card to any scraper that prefers twitter:* tags.
  */
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  icons: { icon: "/brand/logo.png" },
};

/*
  One IceCreamShop node per location, linked from an Organization node, so
  each shop carries its own address, phone, page URL, and, because the two
  schedules genuinely differ, its own hours. Same constants the visible site
  renders; one edit changes both.
*/
const hh = (h: number) => `${String(h).padStart(2, "0")}:00`;
const hoursSpecFor = (l: (typeof locations)[number]) => {
  // One spec for the week while every day truly shares a span (both shops
  // today), else one per day, so this never shows Sunday's hours as everyone's
  // the day the owners split a schedule. Same rule as the shop page's hours line.
  const span = uniformDailySpan(l.hours);
  return span
    ? [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: l.hours.map((h) => h.label),
          opens: hh(span.open),
          closes: hh(span.close),
        },
      ]
    : l.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.label,
        opens: hh(h.open),
        closes: hh(h.close),
      }));
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#org`,
      name: site.name,
      url: site.url,
      email: site.email,
      sameAs: [site.social.facebook],
      foundingDate: String(site.established),
    },
    ...locations.map((l) => ({
      "@type": "IceCreamShop",
      "@id": `${site.url}/#${l.key}`,
      name: `${site.name} ${l.name}`,
      parentOrganization: { "@id": `${site.url}/#org` },
      url: `${site.url}/${l.slug}`,
      telephone: l.phone,
      servesCuisine: ["Ice Cream", "Dessert"],
      priceRange: "$",
      address: {
        "@type": "PostalAddress",
        streetAddress: l.street,
        addressLocality: l.city,
        addressRegion: l.state,
        postalCode: l.zip,
        addressCountry: "US",
      },
      // A shop shut for the winter publishes no hours at all: without a
      // reopening date there is no honest validFrom/validThrough to give a
      // search engine, and the summer schedule would be a false one.
      ...(isClosedForSeason(l) ? {} : { openingHoursSpecification: hoursSpecFor(l) }),
      hasMenu: `${site.url}/menu`,
    })),
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <head>
        {/*
          Flags that JS is available, before first paint. Reveal animations
          only engage on .js, so without this everything renders visible and
          nothing ever flashes.
        */}
        <script
          dangerouslySetInnerHTML={{
            __html: `document.documentElement.classList.add('js')`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-cream"
        >
          Skip to content
        </a>
        <SiteHeader />
        <ShopStatusBar />
        <main id="main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
