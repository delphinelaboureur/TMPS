# Updating the TMPS website

This guide is for lab members. You don't need to know Git or web design, and you don't need to
install anything: everything happens in your browser on GitHub.

**How it works:** you edit your own copy of the site, then send all your edits to Delphine in one
go. Nothing appears on the website until Delphine approves it.

> **Everything you add is public**, including photos, email addresses and earlier versions of your
> text. Only add what you're happy for anyone to see.

## Set up (once)

1. Create a free account at [github.com](https://github.com) and sign in.
2. Open [the TMPS repository](https://github.com/delphinelaboureur/TMPS), click **Fork** (top
   right), then **Create fork**. This makes your own copy, called a *fork*.

You now have a page at `github.com/<your-username>/TMPS`. Make all your edits there.

## Make your edits

1. Open **your fork**. If you've used it before, click **Sync fork**, then **Update branch**, to get
   the latest version of the site.
2. Make your edits:
   - **To change a file:** open it, click the pencil icon, edit the text, then click
     **Commit changes...**
   - **To add a photo:** open the right folder, then click **Add file** and **Upload files**.
   - **To add a new file:** open the right folder, then click **Add file** and
     **Create new file**. Type the file name, ending in `.md`.
3. When GitHub asks where to save, choose to commit directly to the `main` branch. This only changes
   your copy.

Repeat step 2 until **everything** is done: text, photo and links.

## Send everything to Delphine

Send one request with all your edits, not one per file.

1. On your fork's main page, click **Contribute**, then **Open pull request**. A *pull request* asks
   Delphine to add your edits to the site.
2. Check that the edits listed are yours, give it a short title such as "Update Jane Doe's profile",
   and click **Create pull request**.
3. GitHub then tests your edits, which takes a few minutes. The test may have to wait for Delphine's
   approval the first time.
   - **Green tick:** you're done. Delphine will review it.
   - **Red cross:** see [If you get a red cross](#if-you-get-a-red-cross).

**Need to change something after sending it?** Edit your fork again. The request updates by itself, so
don't open a second one.

## What to edit

Each file starts with a settings block between two `---` lines. Keep both lines, the names before the
colons, and the quotation marks. Normal text goes below the second `---`, with a blank line between
paragraphs.

### Your profile

Your file is in `src/content/people/`, named after your first initial and surname, such as `j-doe.md`.
If you're new, create it. A full profile looks like this:

```md
---
name: "Jane Doe"
status: current
group: PhD Students
role: "PhD Student"
headshot: ../../assets/people/j-doe.jpg
links:
  email: jane.doe@example.com
  linkedin: https://www.linkedin.com/in/jane-doe/
  scholar: https://scholar.google.com/citations?user=XXXX
  orcid: https://orcid.org/0000-0000-0000-0000
  website: https://www.example.com
order: 8
featured: false
---

Jane Doe is a PhD student in the TMPS group, working on ... She studied ... at ...

Her research focuses on ...
```

- **`group`** must be exactly one of: `Faculty`, `Project Office`, `PhD Students`,
  `Collaborative PhD Students`, `Alumni`.
- **`links`**: delete the lines you don't need. If you have none, delete `links:` too.
- **`order`** is your position within your group. Leave it as it is; if you're new, use the next
  free number.
- **Leaving the group?** Set `status: alumni` and `group: Alumni`.
- **Bio:** one or two short paragraphs. Avoid bullet points and headings, which don't display well yet.

**Your photo** goes in `src/assets/people/`. For the best result:

- crop it to a square, with your face in the centre (it's shown as a circle)
- keep it small if you can: about 600 × 600 pixels and under 1 MB is plenty
- name it like your profile, in lowercase with no spaces: `j-doe.jpg`

Then add the `headshot:` line to your profile. The file name must match exactly: `.jpg` and `.JPG`
are different.

### A publication

Create a file in `src/content/publications/` named `surname-year-keyword.md`, such as
`doe-2026-dispersion.md`:

```md
---
title: "Full title of the paper"
authors: ["Doe J", "Laboureur D"]
year: 2026
journal: "Name of the journal or conference"
doi: "10.1000/example"
areas: ["dispersion-research"]
piFirstOrSenior: true
openAccess: false
---
```

- **First check that the paper isn't already there.** A co-author may have added it.
- **`authors`**: surname first, then initials, as in `Doe J`. This links the paper to lab members'
  profiles.
- **`doi`**: only the part starting with `10.`, not the full link. No DOI? Replace the line with
  `url: https://...`
- **`areas`**: one or more research topics, written as the topic's file name in
  `src/content/research/` without `.md`, such as `dispersion-research`. Add `review` or `letter` if it
  is one.
- **`piFirstOrSenior`**: `true` if Delphine is the first or last author, otherwise `false`.

### A lab photo

Check that everyone in the photo agrees to it being public. Upload it to `src/assets/lab-life/`
(lowercase name, no spaces, ideally under 2 MB), then create a file in `src/content/lab-life/`, such as
`2026-05-conference.md`:

```md
---
image: ../../assets/lab-life/2026-05-conference.jpg
caption: "The team at a conference in Brussels."
date: 2026-05-01
---
```

The date is year-month-day.

### Research topics and contact details

- **Research topics** are in `src/content/research/`. Keep `blurb` to one sentence, as it's shown on
  the homepage. The full text goes below the second `---`.
- **Figures and photos:** only add images you have the right to publish. A figure from a published
  paper, even your own, may need the publisher's permission.
- **Contact details** are in `src/content/contact/contact.md`.

To add a topic, agree it with Delphine first, then create a file in `src/content/research/` with a
lowercase name and hyphens, such as `hydrogen-safety.md`:

```md
---
title: "Hydrogen safety"
blurb: "One sentence about the topic."
order: 5
---

The full text about the topic ...
```

Changing the design or menus takes more than a text edit. Ask Delphine first.

## If you get a red cross

Your edits are safe and the website hasn't changed. On your pull request, click the failed check to
see its log, and look for one of these messages near the end:

| Message | What to fix |
|---|---|
| `Invalid option: expected one of ...` | A value such as `group` isn't one of the allowed options. Copy one exactly. |
| `Could not find requested image` | The photo's name or folder doesn't match the file. Check capitals and `.jpg` / `.jpeg` / `.png`. |
| `Invalid URL` | A link is incomplete. It must start with `https://`. |
| Anything else | Compare your file with the example above. Look for a missing quotation mark, colon or `---`. |

Fix the file in your fork and commit it. The test runs again by itself. If you're still stuck, leave a
comment on your pull request asking for help.
