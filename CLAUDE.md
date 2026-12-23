# Customizing this site with Claude

This file is both a **guide for you** and **context for [Claude Code](https://claude.com/claude-code)**.
Open this repo in Claude Code (or the Claude app with this folder attached) and work through the
steps below — most are a single copy-pasteable prompt. Run `npm run dev` in another terminal and
watch the site update at http://localhost:4321 as you go.

> Tip: after each step, ask Claude to run `npm run build` to confirm the site still compiles.

> **Lab members:** to update your profile or add a publication or photo in the browser, use the
> shorter **[CONTRIBUTING.md](./CONTRIBUTING.md)** instead. You don't need Claude for that.

---

## How changes reach the live site

The live site is built from `main` in `delphinelaboureur/TMPS`; every push there redeploys it.
**Don't push to that `main` directly.** Work on a branch and open a pull request for Delphine to
approve. Each pull request is built automatically (`.github/workflows/check.yml`). Group related
edits into one pull request, and keep code changes under about 200–300 lines so they're easy to
review.

---

## How this site is structured (so Claude gets it right)

- **Content is Markdown** in `src/content/{people,publications,research,lab-life,contact}/`.
  Schemas are in `src/content.config.ts` — Claude should keep frontmatter valid against them.
- **Site identity** (name, PI, institution, university, URL, mission, nav) lives in
  `src/data/site.ts`. **Contact details** (address, email, phone, map, social links) are a single
  Markdown entry, `src/content/contact/contact.md`.
- **Research topics** are one Markdown file per topic in `src/content/research/` (`title` +
  `blurb` + `order`). The filename (slug) is also the tag that publications use in `areas`, so a new
  topic needs no code changes.
- **Pages** are in `src/pages/`; **components** in `src/components/`. Most pages are data-driven, so
  you rarely edit them directly — you edit content + `site.ts`.

---

## Step 1 — Site identity & contact

> **Prompt:** “Fill in `src/data/site.ts` for my lab. Lab name: ___. Short name: ___. PI: ___.
> Institution: ___. University: ___. One-sentence mission: ___. Then fill in
> `src/content/contact/contact.md`: address: ___. Email/phone: ___. Website/Scholar/Twitter/
> GitHub/LinkedIn links: ___.”

Contact details are their own Markdown file, so updating the address, email, phone, or any social
link later is just editing `src/content/contact/contact.md` — no code changes, and it updates the
Contact page, the footer, and the Publications page's "View on Google Scholar" button at once.

## Step 2 — Research topics

Each topic is one Markdown file in `src/content/research/` — `title`, `blurb`, `order`. These
drive the Research page, the homepage "Research areas" cards, and the Publications filter chips,
so adding, renaming (`title`), or reordering a topic is just editing files, no code changes. Name the
file in lowercase with hyphens, and restart `npm run dev` after adding one. If you rename or delete a
topic's **file**, update the `areas` of any publication tagged with it, or the build will fail.

`blurb` is the short, one-sentence lead-in shown on the homepage cards — keep it to one sentence.
For a longer write-up on the Research page itself (multiple paragraphs, project descriptions,
etc.), write it in the **Markdown body** below the frontmatter, with a **blank line between each
paragraph** (standard Markdown) — not inside the `blurb:` string, which folds onto one line.

A topic can also have one or more photos on the Research page: drop images in
`src/assets/research/` and list them under `gallery:` in that topic's frontmatter, e.g.

```yaml
gallery:
  - photo: ../../assets/research/one.jpg
    caption: "Optional caption"
  - photo: ../../assets/research/two.jpg
```

(a single photo is just a one-item list). Don't repeat `photo:`/`caption:` as separate top-level
keys for each image — YAML silently keeps only the last of any repeated key, so earlier ones
would vanish; always use the `gallery:` list for more than one photo.

A topic can also link out to an external page (e.g. a VKI facility page, a project website) via
`link: { label: "...", url: "https://..." }` in its frontmatter — rendered as a small arrow link
on the Research page.

> **Prompt:** “Replace the example research topics with mine: ___, ___, ___. Create one file per
> topic in `src/content/research/` (filename = slug, e.g. `my-topic.md`). Update the
> number of topics mentioned in the intro in `src/pages/research.astro`.”

## Step 3 — People

> **Prompt:** “Create `src/content/people/` entries for my lab from this roster: [paste names,
> roles, groups (Faculty/Project Office/PhD Students/Collaborative PhD Students/Alumni), and a sentence of bio
> each]. Use the schema in content.config.ts. I’ll drop headshots into `src/assets/people/` named
> to match the `headshot:` paths.” Then set the PI in `NON_MENTEE_SLUGS` in `src/lib/content.ts`.

Add headshots as ~600px **square** images in `src/assets/people/`. Portraits rarely come square — ask
Claude to crop each to a centered head-and-shoulders square (face on the upper third, a little
headroom) so the roster looks consistent; it can do this with ImageMagick.

**Get names and slugs right.** A person's slug is their filename, `first-initial-surname` (e.g.
`j-ortega-marquez`), and it becomes their profile URL — so a typo'd slug ships a typo'd URL. Ask
Claude to sanity-check each name against the person's public presence (an easy thing to misspell on a
roster) and to use the correct surname in the slug. Renaming a slug also means renaming the matching
`src/assets/people/<slug>` headshot (and its `headshot:` path) — and if that surname appears in a
publication slug, rename that to match.

**Ordering.** Each group sorts by the numeric `order` field. To list a group alphabetically by
surname instead (handy for a long Alumni list, so you never renumber when someone joins), ask Claude
to adjust `getGroupedPeople()` in `src/lib/content.ts` — it can derive the surname from the slug.

## Step 4 — Publications

Two options:

- **Quick:** “Here’s my CV / Google Scholar — create `src/content/publications/*.md` for each paper
  (one file per paper, frontmatter per the schema). Tag each with my `areas`, set
  `piFirstOrSenior` appropriately, and set `openAccess` where there’s a PMCID.”
- **Scripted (bulk):** generate `scripts/data/cv-publications.json`
  (`[{title, authors:[{name,mentee,coFirstSenior}], journal, year, doi, pmid, pmcid}]`), set the
  PI surname via `PI_SURNAME`, then `node scripts/migrate-publications.mjs`. It’s additive — re-run
  it when you publish new papers and it adds only the new ones.

Citation counts fill in automatically once you enable the weekly Action (see SETUP.md), or ask
Claude to add `citations:` manually.

The “Mentee-led” badge isn't set per paper: it appears when the first author has a profile in
`src/content/people/` and isn't listed in `NON_MENTEE_SLUGS` in `src/lib/content.ts`.

## Step 4b — Profile links (ORCID, LinkedIn, …)

Each person's `links` can hold `email`, `website`, `scholar`, `orcid`, `twitter`, and `linkedin` —
rendered as brand icons on their profile page, and (LinkedIn + ORCID) as small badges under their
card on the People grid. Two complementary ways to fill them in:

**Automated ORCID enrichment — from your own papers.** An ORCID iD is author-asserted on a paper,
so you can recover your people's ORCIDs straight from your publications' metadata, no searching.
After Step 4 (so the `publications` collection has DOIs/PMIDs):

```bash
npm run enrich:orcid -- --email=you@lab.edu             # dry run — shows suggestions
npm run enrich:orcid -- --write --email=you@lab.edu     # write the exact-name matches
```

It cross-references every publication's authors via Crossref + PubMed, matches them to your roster
by name, and fills in `links.orcid`. Exact-name matches are written; partial / surname-only matches
are printed for you to confirm (add `--include-partial` to write those too). It never overwrites an
existing iD and reports any conflicts. (`--email` is the polite-pool contact for the APIs.)

**Claude-assisted profile finding — LinkedIn, Scholar, personal sites.** These aren't in publication
metadata, so ask Claude to look them up:

> **Prompt:** "For each person in `src/content/people/`, find their best-matching **LinkedIn** and
> **Google Scholar** profile. Use their role, institution, and field (from their bio) to
> disambiguate same-named people; for each give a confidence (high/med/low) and the evidence, and
> DON'T guess — leave it blank rather than risk a wrong link. Show me the candidates to confirm
> before adding anything."

A wrong link on a public page is worse than none, so hold Claude to the "show evidence + confidence,
never guess" rule above and **verify before publishing**. For a big roster, ask Claude to fan the
search across several subagents and hand you a clickable checklist (each name with its candidate
link and a tick box) to confirm — it then adds only the ones you approve. ORCID matches found via
publication co-authorship (the `enrich:orcid` script) are the most reliable; same-name LinkedIn
profiles are the easiest to get wrong, so click through and confirm each.

## Step 5 — Figures (mind the copyright gate)

Figures render **only** if `rightsConfirmed: true` (default is `false`). Only post figures you have
the right to (open-access/CC, or your own author-reuse rights).

**This is a must-follow rule for every image on this site**, including research topic photos
(`gallery:`). The TMPS site doesn't have the template's figures gallery yet, so nothing enforces the
rule automatically: ask the user to confirm the rights before adding any figure.

> **Prompt:** “Add a figure: image at `src/assets/figures/___.png`, from paper `<pub-slug>`, caption
> ___, license CC-BY (or publisher-permission). Set rightsConfirmed only if I confirm I have the
> rights.”

## Step 6 — Lab Life photos

Each photo is one Markdown file in `src/content/lab-life/`:

```md
---
image: ../../assets/lab-life/<filename>.jpg
caption: "A sentence about the photo."
date: 2026-05-01
featured: false
---
```

Drop the image itself into `src/assets/lab-life/`, named to match the `image:` path.

> **Prompt:** “Add my photos in `src/assets/lab-life/` as Lab Life entries with captions and
> dates.” Photos get a click-to-zoom lightbox automatically.

## Step 7 — Logo

The favicon in `public/` is still the template's placeholder.

> **Prompt:** “Design a simple SVG logo for my lab themed around ___, on a [color] tile; output
> `public/favicon.svg` and regenerate `favicon.ico` + the PNG icon set.”

## Step 8 — Ship it

Deployment is already set up: merging a pull request into `main` redeploys the site. See
**[SETUP.md](./SETUP.md)** for the optional extras: a custom domain, and the `SERPAPI_KEY` secret +
`SCHOLAR_AUTHOR_ID` variable for citation counts.

---

## Hit a bug *in the template*? Send it upstream

This site was created from the **[lab-website-template](https://github.com/bchcohenlab/lab-website-template)**
(upstream: `bchcohenlab/lab-website-template`). When a problem or improvement belongs to the template
rather than to your own content, report it back so it's fixed for everyone.

**Claude: watch for template-level problems as you work, and when one comes up, proactively offer to
file it upstream — don't wait to be asked.**

- **Template-level → report upstream:** bugs or rough edges in `src/components/`, `src/pages/`,
  `src/lib/`, the schemas in `content.config.ts`, `scripts/`, `.github/workflows/`, styles, the
  build/deploy, or these docs; missing features; confusing or wrong instructions.
- **Your own content → just fix it here, never report:** anything under `src/content/`,
  `src/data/site.ts`, your images, or your copy.

**Always confirm with the user before submitting** (issues and PRs are public), draft the
title/body for their review, and **never include their lab's content, names, emails, or keys** in the
report. Requires the GitHub CLI authenticated (`gh auth status`); if `gh` is missing, point them to
the repo's **Issues** tab on github.com.

**Default — open an issue** (works for anyone):

```bash
gh issue create --repo bchcohenlab/lab-website-template \
  --title "<short summary>" \
  --body "<what happened · steps to reproduce · expected vs actual · OS + Node version · a suggested fix/diff if you have one>"
```

**If you have a concrete fix — open a pull request** (Claude orchestrates this):

```bash
# 1) fork the template once (separate from this repo), then work inside the fork:
gh repo fork bchcohenlab/lab-website-template --clone --remote
# 2) Claude: in the fork, apply ONLY the template fix on a new branch, commit, push.
# 3) open the PR against upstream:
gh pr create --repo bchcohenlab/lab-website-template \
  --title "<short summary>" --body "<what this fixes and why>"
```

Keep the PR scoped to the template change — no lab-specific content, secrets, or generated `dist/`.

---

## Conventions for Claude

- Keep all frontmatter valid against `src/content.config.ts`; run `npm run build` to verify.
- A person’s “slug” is their Markdown filename without `.md` (used in `NON_MENTEE_SLUGS`).
- Don’t set `rightsConfirmed: true` on a figure unless the user confirms they hold the rights. The same
  goes for adding any other image: get that confirmation first.
- Prefer editing content + `site.ts` + `lib/content.ts` over editing the page components.
- Match the existing code style; keep components data-driven.
