import { getCollection, render, type CollectionEntry } from "astro:content";

export type Person = CollectionEntry<"people">;
export type Publication = CollectionEntry<"publications">;
export type Topic = CollectionEntry<"research">;
export type Contact = CollectionEntry<"contact">["data"];

/** Contact details — a single entry, src/content/contact/contact.md. */
export async function getContact(): Promise<Contact> {
  const [entry] = await getCollection("contact");
  return entry.data;
}

// A publication tag: a research topic (one .md file per topic in
// src/content/research/, slug = filename) or a publication type. Checked against
// the files at build time by `areaTags` in content.config.ts.
export type AreaSlug = string;

const TYPE_LABELS: Record<"review" | "letter", string> = {
  review: "Review",
  letter: "Letter / commentary",
};

/** Research topics in display order — add/edit files in src/content/research/. */
export async function getTopics(): Promise<Topic[]> {
  const topics = await getCollection("research");
  return topics.sort((a, b) => a.data.order - b.data.order);
}

/** slug -> display label, for every area tag (research topics + publication types). */
export async function getAreaLabels(): Promise<Record<AreaSlug, string>> {
  const topics = await getTopics();
  const labels = { ...TYPE_LABELS } as Record<AreaSlug, string>;
  for (const t of topics) labels[t.id as AreaSlug] = t.data.title;
  return labels;
}

/** Publications filter chips, grouped (topics from the content collection, then type). */
export async function getFilterGroups(): Promise<{ title: string; slugs: AreaSlug[] }[]> {
  const topics = await getTopics();
  return [
    { title: "Topic", slugs: topics.map((t) => t.id as AreaSlug) },
    { title: "Type", slugs: ["review", "letter"] },
  ];
}

/** Research-page groups → each topic with its most-recent pubs (capped) + total count, plus the
 * topic's rendered Markdown body (an extended write-up, when the file has one — the blurb alone
 * stays the short lead-in). Topics always appear, even with zero publications, so the page reads
 * as a topic overview. */
export async function getResearchGroups(limit = 4) {
  const [topics, pubs] = await Promise.all([getTopics(), getPublications()]);
  const areas = await Promise.all(
    topics.map(async (t) => {
      const slug = t.id as AreaSlug;
      const all = pubs.filter((p) => p.data.areas.includes(slug));
      const { Content } = await render(t);
      const hasBody = (t.body ?? "").trim().length > 0;
      return {
        slug,
        label: t.data.title,
        blurb: t.data.blurb,
        gallery: t.data.gallery,
        link: t.data.link,
        Content: hasBody ? Content : null,
        pubs: all.slice(0, limit),
        total: all.length,
      };
    }),
  );
  return [{ title: "Research topics", areas }];
}

/** Count of publications per area slug (for filter-chip labels). */
export async function getAreaCounts() {
  const pubs = await getPublications();
  const counts: Partial<Record<AreaSlug, number>> = {};
  for (const p of pubs) for (const a of p.data.areas as AreaSlug[]) counts[a] = (counts[a] || 0) + 1;
  return counts;
}

// Display order of groups within the People page.
export const GROUP_ORDER = [
  "Faculty",
  "Project Office",
  "PhD Students",
  "Collaborative PhD Students",
  "Alumni",
] as const;

const byOrder = (a: Person, b: Person) => a.data.order - b.data.order;

/** People grouped and ordered: current groups first, then Alumni. */
export async function getGroupedPeople() {
  const people = await getCollection("people");
  return GROUP_ORDER.map((group) => ({
    group,
    people: people.filter((p) => p.data.group === group).sort(byOrder),
  })).filter((g) => g.people.length > 0);
}

// Display order of groups within the Alumni list (People page).
const ALUMNI_GROUP_ORDER = ["PhD", "RM", "Staff"] as const;
const ALUMNI_GROUP_LABELS: Record<(typeof ALUMNI_GROUP_ORDER)[number], string> = {
  PhD: "PhD alumni",
  RM: "Research Master alumni",
  Staff: "Staff alumni",
};

/** Alumni grouped (PhD / RM / Staff) and ordered within each group. */
export async function getAlumni() {
  const entries = await getCollection("alumni");
  return ALUMNI_GROUP_ORDER.map((group) => ({
    group,
    label: ALUMNI_GROUP_LABELS[group],
    people: entries
      .filter((p) => p.data.group === group)
      .sort((a, b) => a.data.order - b.data.order),
  })).filter((g) => g.people.length > 0);
}

/** Publications newest-first. */
export async function getPublications() {
  const pubs = await getCollection("publications");
  return pubs.sort(
    (a, b) => b.data.year - a.data.year || a.data.title.localeCompare(b.data.title),
  );
}

// --- author <-> person matching (best-effort, for profile pages) -----------

const normAlpha = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z]/g, "");

export interface PersonKey {
  initial: string;
  last: string;
}

export function personKey(name: string): PersonKey {
  const base = name.split(",")[0].trim(); // drop trailing credentials
  const toks = base.split(/\s+/);
  return {
    initial: (normAlpha(toks[0])[0] || ""),
    last: normAlpha(toks[toks.length - 1] || ""),
  };
}

/** Does a CV-style author string ("Miller GN", "Ortega-Marquez J") name this person? */
export function authorIsPerson(author: string, pk: PersonKey): boolean {
  if (!pk.last) return false;
  const m = author.trim().match(/^(.*?)\s+([A-Za-z]{1,4})$/);
  const wholeLast = normAlpha(m ? m[1] : author);
  const initials = m ? m[2].toLowerCase() : "";
  const lastOk = wholeLast.includes(pk.last);
  const initialOk = !pk.initial || !initials || initials[0] === pk.initial;
  return lastOk && initialOk;
}

/** Publications authored by a person, newest-first (best-effort name match). */
export function publicationsForPerson(person: Person, pubs: Publication[]) {
  const pk = personKey(person.data.name);
  return pubs.filter((p) => p.data.authors.some((a) => authorIsPerson(a, pk)));
}

// Everyone profiled is treated as a "mentee" for the publication badges EXCEPT
// the people listed here (typically the PI and senior faculty/collaborators).
// Use each person's slug = their markdown filename without ".md".
export const NON_MENTEE_SLUGS = new Set(["d-laboureur"]);

/** Build an `isMentee(authorString)` predicate from the people collection. */
export function menteeMatcher(people: Person[]) {
  const dir = people.map((p) => ({ slug: p.id, key: personKey(p.data.name) }));
  return (author: string) => {
    const d = dir.find((x) => authorIsPerson(author, x.key));
    return !!d && !NON_MENTEE_SLUGS.has(d.slug);
  };
}

const menteeLed = (p: Publication, isMentee: (a: string) => boolean) =>
  isMentee(p.data.authors[0] ?? "");

/**
 * Featured predicate: a mentee-led paper, or a PI first/senior paper from
 * 2019 on. Mentee status is membership-derived (see menteeMatcher).
 */
export function featuredMatcher(people: Person[]) {
  const isMentee = menteeMatcher(people);
  return (p: Publication) => {
    // Letters and reviews aren't "featured" primary research on the homepage.
    if (p.data.areas.includes("letter") || p.data.areas.includes("review")) return false;
    return menteeLed(p, isMentee) || (p.data.piFirstOrSenior && p.data.year >= 2019);
  };
}

/** Sort featured papers: mentee-led first, then most recent. */
export function featuredSorter(people: Person[]) {
  const isMentee = menteeMatcher(people);
  return (a: Publication, b: Publication) => {
    const diff = Number(menteeLed(b, isMentee)) - Number(menteeLed(a, isMentee));
    return diff || b.data.year - a.data.year;
  };
}
