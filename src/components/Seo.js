import React from "react"
import profile from "../content/profile.json"
import experience from "../content/experience.json"
import log from "../content/log.json"

const site = "https://haribhandari.me"
const name = "Hari Bhandari"
const york = { "@type": "CollegeOrUniversity", name: "University of York", url: profile.links.york }

const ids = {
  website: `${site}/#website`,
  person: `${site}/#person`,
}

/** Short reference to the one person this whole site is about. Use it as `author` in page data. */
export const personRef = { "@id": ids.person }

const website = {
  "@type": "WebSite",
  "@id": ids.website,
  url: `${site}/`,
  name,
  alternateName: ["Hari Bhandari portfolio", "haribhandari.me"],
  description: profile.description,
  inLanguage: "en-GB",
  publisher: personRef,
  author: personRef,
  copyrightHolder: personRef,
}

/**
 * The person record. It is sent on every page so that search engines and AI systems reading any
 * single page can tie it to the same Hari Bhandari, his employer, his university and his profiles.
 */
const person = {
  "@type": "Person",
  "@id": ids.person,
  name,
  givenName: "Hari",
  familyName: "Bhandari",
  url: `${site}/`,
  mainEntityOfPage: `${site}/`,
  image: {
    "@type": "ImageObject",
    url: `${site}/hari-bhandari.jpg`,
    width: 960,
    height: 1200,
    caption: "Hari Bhandari",
  },
  description: profile.description,
  jobTitle: ["PhD Researcher in Safe AI", "Senior Software Engineer"],
  hasOccupation: [
    { "@type": "Occupation", name: "AI safety researcher" },
    { "@type": "Occupation", name: "Software engineer" },
  ],
  worksFor: { "@type": "Organization", name: experience.company, url: profile.links.dashing },
  affiliation: [
    york,
    { "@type": "EducationalOrganization", name: "UKRI SAINTS Centre for Doctoral Training", url: profile.links.saints },
  ],
  alumniOf: york,
  hasCredential: {
    "@type": "EducationalOccupationalCredential",
    name: "BEng Computer Science, First Class Honours",
    credentialCategory: "degree",
    recognizedBy: york,
  },
  award: experience.awards.map(a => a.title),
  homeLocation: { "@type": "Country", name: "United Kingdom" },
  knowsAbout: [
    "AI safety",
    "Safe AI",
    "Uncertainty estimation",
    "Runtime assurance",
    "Autonomous systems",
    "UAV inspection",
    "Landslide detection",
    "Computer vision",
    "Underwater object detection",
    "Robotics",
    "Software architecture",
    "Full-stack engineering",
  ],
  email: `mailto:${profile.links.email}`,
  sameAs: [profile.links.linkedin, profile.links.github],
}

const crumbs = (pathname, trail) => ({
  "@type": "BreadcrumbList",
  "@id": `${site}${pathname}#breadcrumb`,
  itemListElement: [{ label: "Home", to: "/" }, ...trail].map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: c.label,
    item: `${site}${c.to}`,
  })),
})

/**
 * Head tags for one page.
 *
 * - `label`: short page name for the breadcrumb when `title` is a long descriptive one.
 * - `breadcrumb`: [{ label, to }] below Home, for the breadcrumb search engines show.
 * - `type`: schema.org type of the page itself (WebPage, ProfilePage, AboutPage, ContactPage, CollectionPage).
 * - `jsonLd`: extra schema.org nodes for what the page is about (articles, a blog, a case study).
 * - `noindex`: keep the page out of search results.
 */
const Seo = ({
  title,
  label,
  description,
  pathname = "/",
  breadcrumb,
  type = "WebPage",
  jsonLd,
  noindex,
  children,
}) => {
  const home = pathname === "/"
  const fullTitle = !title ? `${name} · ${profile.role}` : title.includes(name) ? title : `${title} · ${name}`
  const desc = description || profile.description
  const url = `${site}${pathname}`
  const image = `${site}/og.png`
  const trail = breadcrumb || (home || !title ? [] : [{ label: label || title, to: pathname }])

  const page = {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name: fullTitle,
    description: desc,
    inLanguage: "en-GB",
    isPartOf: { "@id": ids.website },
    about: personRef,
    author: personRef,
    primaryImageOfPage: { "@type": "ImageObject", url: image, width: 1200, height: 630 },
    ...(type === "ProfilePage" || type === "AboutPage" ? { mainEntity: personRef } : {}),
    // The log's "updated" date is the last time the site's content changed.
    ...(type === "ProfilePage" ? { dateModified: `${log.updated}T09:00:00+00:00` } : {}),
    ...(trail.length ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
  }
  const graph = {
    "@context": "https://schema.org",
    "@graph": [website, person, page, ...(trail.length ? [crumbs(pathname, trail)] : []), ...(jsonLd || [])],
  }

  return (
    <>
      <title>{fullTitle}</title>
      <meta name="description" content={desc} />
      <link rel="canonical" href={url} />
      <meta name="author" content={name} />
      <meta
        name="robots"
        content={
          noindex ? "noindex, follow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
        }
      />
      <meta name="theme-color" content="#0e1012" media="(prefers-color-scheme: dark)" />
      <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />

      <meta property="og:type" content={home ? "profile" : "website"} />
      {home && <meta property="profile:first_name" content="Hari" />}
      {home && <meta property="profile:last_name" content="Bhandari" />}
      <meta property="og:site_name" content={name} />
      <meta property="og:locale" content="en_GB" />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={desc} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content="Hari Bhandari, PhD researcher in Safe AI at the University of York." />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={desc} />
      <meta name="twitter:image" content={image} />

      {/* Other places that are verifiably the same person, and machine-readable versions of the site. */}
      <link rel="me" href={profile.links.linkedin} />
      <link rel="me" href={profile.links.github} />
      <link rel="alternate" type="application/rss+xml" title="Hari Bhandari · Research log" href="/log.xml" />
      <link rel="alternate" type="text/plain" title="Site summary for AI systems" href="/llms.txt" />

      <script type="application/ld+json">{JSON.stringify(graph)}</script>
      {children}
    </>
  )
}

export default Seo
