const path = require("path")
const { featured } = require("./src/content/projects.json")

// One case-study page per featured project, driven by src/content/projects.json.
exports.createPages = ({ actions }) => {
  const template = path.resolve("./src/templates/case-study.js")
  featured.forEach((project, index) => {
    const next = featured[(index + 1) % featured.length]
    actions.createPage({
      path: `/projects/${project.slug}/`,
      component: template,
      context: { slug: project.slug, nextSlug: next.slug },
    })
  })
}

// The research log as an RSS feed at /log.xml, so progress can be followed from a feed reader.
exports.onPostBuild = () => {
  const fs = require("fs")
  const log = require("./src/content/log.json")
  const site = "https://haribhandari.me"
  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const items = log.entries
    .map(e => {
      const body = [e.body, ...e.points.map(p => `${p}.`)].join(" ")
      const id = `${site}/log/#${e.date}-${e.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`
      return `    <item>
      <title>${esc(e.title)}</title>
      <link>${site}/log/#entry-${e.date}</link>
      <guid isPermaLink="false">${esc(id)}</guid>
      <pubDate>${new Date(`${e.date}T09:00:00Z`).toUTCString()}</pubDate>
      <category>${esc(e.tag)}</category>
      <description>${esc(body)}</description>
    </item>`
    })
    .join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Hari Bhandari · Research log</title>
    <link>${site}/log/</link>
    <atom:link href="${site}/log.xml" rel="self" type="application/rss+xml" />
    <description>${esc(log.intro)}</description>
    <language>en-GB</language>
    <lastBuildDate>${new Date(`${log.updated}T09:00:00Z`).toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`
  fs.writeFileSync(path.join(__dirname, "public", "log.xml"), xml)

  // Plain-text versions of the site for AI systems: /llms.txt and /llms-full.txt.
  require("./scripts/ai-files").write(path.join(__dirname, "public"))
}
