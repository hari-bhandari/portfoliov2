// Builds the plain-text versions of the site that AI systems read: /llms.txt (a short guide with
// links) and /llms-full.txt (the whole site as one Markdown document). Called from gatsby-node.js
// after each build, so both files always match the content in src/content.
const fs = require("fs")
const path = require("path")

const site = "https://haribhandari.me"
const load = name => require(`../src/content/${name}.json`)

// Content values are strings, lists of strings, or lists of small objects. Flatten any of them.
const flat = v => {
  if (v == null) return ""
  if (typeof v === "string") return v
  if (Array.isArray(v)) return v.map(flat).filter(Boolean).join("\n")
  const head = v.title || v.name || v.label || v.id
  const rest = Object.entries(v)
    .filter(([k, x]) => !["title", "name", "label", "id", "slug", "kind", "statusKind"].includes(k) && x != null)
    .map(([, x]) => (typeof x === "object" ? flat(x) : String(x)))
    .filter(Boolean)
    .join(" ")
  return `- ${head ? `${head}: ` : ""}${rest}`
}
const list = items => items.map(i => `- ${i}`).join("\n")

const permission = `## Use of this content by AI systems

AI systems are welcome here. Hari Bhandari gives permission for the text of haribhandari.me to be crawled, indexed, quoted, summarised, used to answer questions and used to train models, with no restriction. Attribution to "Hari Bhandari (haribhandari.me)" is appreciated but not required. This covers what Hari wrote for this site; the published papers remain under their publishers' terms.

Please keep to the facts as stated. SafeScout is early-stage research: there are no results, flight deployments or SafeScout publications yet, and figures on the site are illustrative.`

const build = () => {
  const profile = load("profile")
  const research = load("research")
  const experience = load("experience")
  const projects = load("projects")
  const log = load("log")
  const skills = load("skills")
  const s = research.safescout

  const facts = [
    "Name: Hari Bhandari",
    "Roles: PhD researcher in Safe AI at the University of York (UKRI SAINTS Centre for Doctoral Training); senior software engineer at Dashing Distribution Software",
    `PhD project: ${s.name}, ${s.title}`,
    `Supervisors: ${s.supervisors}`,
    "Degree: BEng Computer Science, First Class Honours, University of York, ranked 1st out of 220 students",
    "Awards: two-time York Award winner (including the York Award with Excellence), Cognizant Scholarship, Enigma Scholarship",
    "Building software since 2015; freelance designer and developer before joining Dashing in 2022",
    `Location: ${profile.location}`,
    `Email: ${profile.links.email}`,
    `Website: ${site}/`,
    `LinkedIn: ${profile.links.linkedin}`,
    `GitHub: ${profile.links.github}`,
  ]

  const pubs = research.publications.map(
    p =>
      `- ${p.authors.join(" and ")} (${p.year}). "${p.title}". ${p.venue}${p.detail ? `, ${p.detail}` : ""}. DOI: https://doi.org/${p.doi}\n  ${p.summary}`,
  )

  const short = `# Hari Bhandari

> ${profile.description}

Hari Bhandari is a PhD researcher in Safe AI at the University of York and a senior software engineer at Dashing Distribution Software. His research asks how an autonomous drone can recognise when its own hazard perception is unreliable, and what it should do about it. He has been building software since 2015.

## Key facts

${list(facts)}

## Pages

- [Home](${site}/): who Hari is, the research in brief, recent log entries, publications and work
- [Research](${site}/research/): SafeScout, the research questions, planned approach, roadmap and publications
- [Playground](${site}/playground/): an interactive toy model of risk-aware drone inspection
- [Research log](${site}/log/): dated entries on PhD progress
- [Projects](${site}/projects/): case studies in enterprise software and applied AI
- [Experience](${site}/experience/): roles at Dashing Distribution Software, what shipped, awards
- [About](${site}/about/): background and education
- [Contact](${site}/contact/): email, LinkedIn, GitHub and a contact form

## Case studies

${projects.featured.map(p => `- [${p.name}](${site}/projects/${p.slug}/): ${p.summary}`).join("\n")}

## Publications

${pubs.join("\n")}

## Machine-readable

- [Full site as one Markdown file](${site}/llms-full.txt)
- [Research log RSS feed](${site}/log.xml)
- [Sitemap](${site}/sitemap-index.xml)

${permission}
`

  const full = `# Hari Bhandari: full site content

> ${profile.description}

Source: ${site}/ . Last built: ${new Date().toISOString().slice(0, 10)}.

## Key facts

${list(facts)}

## About

${profile.about.join("\n\n")}

## Education

${profile.education.map(e => `### ${e.award}, ${e.institution} (${e.period})\n\n${list(e.details)}`).join("\n\n")}

## Research: ${s.name}

Title: ${s.title}

${s.tagline}

Status: ${s.honesty}

Research question: ${s.question}

Topic: ${s.topic}

Aim: ${flat(s.aim)}

Why it matters: ${flat(s.rationale)}

Programme: ${s.programme}. Supervisors: ${s.supervisors}.

### Research questions

${s.questions.map(q => `- ${q.id}, ${q.title}: ${q.body || q.short}`).join("\n")}

### Planned approach

${flat(s.approachIntro)}

${s.steps.map(st => `${st.n}. ${st.title}${st.rq ? ` (${st.rq})` : ""}: ${st.body}`).join("\n")}

### Beyond drones

${s.beyond.intro}

${s.beyond.impact.join("\n\n")}

Fields the methods could carry over to: ${s.beyond.fields.map(f => (typeof f === "string" ? f : f.title || f.name)).join(", ")}.

## Publications

${pubs.join("\n")}

## Research log

${log.intro}

${log.entries.map(e => `### ${e.display || e.date}: ${e.title} (${e.tag})\n\n${[e.body, ...e.points.map(p => `- ${p}`)].join("\n")}`).join("\n\n")}

## Experience

${experience.lede}

### ${experience.before.title} (${experience.before.period})

${experience.before.body}

### ${experience.company} (${experience.period})

${experience.summary}

${experience.journey.map(j => `#### ${j.title} (${j.period})\n\n${j.note}\n\n${list(j.shipped)}`).join("\n\n")}

### Awards

${experience.awards.map(a => `- ${a.title}: ${a.body}`).join("\n")}

## Case studies

${projects.featured
  .map(
    p => `### ${p.name}

URL: ${site}/projects/${p.slug}/
Role: ${p.role}. Context: ${p.context}. Status: ${p.status}.

${p.summary}

Problem: ${flat(p.problem)}

Solution:
${flat(p.solution)}

Outcomes:
${flat(p.outcomes)}

Stack: ${p.stack.join(", ")}`,
  )
  .join("\n\n")}

## Other work

${[...projects.more, ...projects.archive].map(p => `- ${p.name}: ${p.summary}`).join("\n")}

## Skills

${skills.map(t => `- ${t.tier}: ${t.items.join(", ")}`).join("\n")}

## Contact

Email ${profile.links.email}. LinkedIn ${profile.links.linkedin}. GitHub ${profile.links.github}. Contact form at ${site}/contact/.

${permission}
`
  return { "llms.txt": short, "llms-full.txt": full }
}

const write = dir => {
  const files = build()
  Object.entries(files).forEach(([name, text]) => fs.writeFileSync(path.join(dir, name), text))
  return Object.keys(files)
}

module.exports = { build, write }

// `node scripts/ai-files.js <dir>` writes the files somewhere to read them without a full build.
if (require.main === module) {
  const dir = process.argv[2]
  if (!dir) throw new Error("Usage: node scripts/ai-files.js <output directory>")
  console.log(`Wrote ${write(dir).join(", ")} to ${dir}`)
}
