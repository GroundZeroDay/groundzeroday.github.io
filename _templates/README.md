# Ground Zero Day publishing guide

The website uses four Jekyll collections. Create an entry from one of these
templates; there is no need to write HTML or manually update navigation.

| Template | Publish in | Example public path |
| --- | --- | --- |
| `project.md` | `_projects/` | `/projects/my-project/` |
| `research.md` | `_research/` | `/research/my-study/` |
| `field-note.md` | `_field_notes/` | `/field-notes/my-note/` |
| `presentation.md` | `_presentations/` | `/presentations/my-talk/` |

Keep the templates in `_templates/`. This directory is not a publication
collection. Use a stable, lowercase, hyphen-separated filename for each new
entry; the filename determines its public URL. Do not rename a published file
just because its title changes.

## 1. Draft outside the public repository

Work from a private directory or private repository you control. For example,
from the GroundZeroDay repository in PowerShell:

```powershell
New-Item -ItemType Directory -Path "G:\Projects\GZD-Drafts" -Force
Copy-Item .\_templates\project.md "G:\Projects\GZD-Drafts\my-project.md"
```

The templates contain `published: false` as a safeguard against accidental
publication through Jekyll. This is **not** a privacy control: any file or
commit pushed to a public repository can be read regardless of this field.
Never put confidential drafts, original employer artifacts, raw logs, or
secrets in the public website repository.

## 2. Fill out the Markdown

The area between the two `---` lines is YAML front matter. It controls where
and how the entry appears. Leave the heading levels as Markdown (start with
`##` rather than adding a duplicate title). The layout displays the title.

| Field | How to use it |
| --- | --- |
| `title` | The public title. |
| `description` | A short, useful summary for cards and the entry header. |
| `date` | The public publication date, formatted as YYYY-MM-DD. Entries are sorted by this field. |
| `topic` | An optional technical classification, such as Security Operations or Applied AI. |
| `published` | Keep false while drafting. Set to true only when the reviewed entry is ready for local publication testing. |
| `status` | Optional, primarily for projects. Recommended values: In progress, Active, Complete, Archived. |
| `updated` | Optional date of the most recent substantial revision; retain the original publication date. |
| `featured` | Projects only: set true to make an eligible project a homepage feature. If more than one is marked, the newest is chosen. |
| `image` | Optional site-relative path to a reviewed cover file. |
| `image_alt` | Required if a cover is provided; describe the image for accessibility. |
| `image_fit` | Optional: use `cover` for photographs if cropping is acceptable. Leave unset for diagrams and screenshots. |

Replace all prompts and placeholder dates. Delete unused optional sections
and fields rather than leaving empty headings. These are starting points,
not rigid documentation requirements.

## 3. Prepare reviewed assets

Use a per-entry folder when assets are needed:

```text
assets/
  images/
    projects/my-project/cover.webp
    research/my-study/diagram.webp
    field-notes/my-note/screenshot.png
    presentations/my-talk/cover.webp
```

The image path in the front matter creates a cover on supported cards.
A field note is a text-first journal entry; include any illustrations within
its Markdown body. To place an image in any article, use Markdown:

```markdown
![Architecture showing the lab boundaries](/assets/images/projects/my-project/architecture.webp)
```

Use local reviewed assets, descriptive alternative text, and reasonably sized
images. Cover images are not mandatory. Link supporting material only if it
is reviewed and suitable for public distribution.

## 4. Review before copying to the site

- Confirm the work and materials can be shared; do not disclose confidential
  work or material you are not authorized to publish.
- Remove credentials, tokens, personal details, internal hostnames and IP
  addresses, environment identifiers, and other sensitive information.
- Inspect screenshots, diagrams, logs, documents, metadata and links for
  identifying or confidential information; use synthetic examples if needed.
- Explain your contribution, distinguish evidence from assumptions, and
  credit external resources and meaningful AI assistance.
- For projects, make sure status and known limitations reflect reality.
- Remove all template prompts, test data and unfinished placeholders.

Copy only the reviewed Markdown file and reviewed assets into the relevant
website folders. Set `published: true` locally when ready to preview.

## 5. Preview and commit intentionally

Start the local Jekyll server from the website repository:

```powershell
cmd.exe /c "bundle exec jekyll serve"
```

Check the entry, its section listing, homepage behavior, links, images, tables
and code blocks. Check a narrower browser width. Confirm dates and metadata.

Stage only the reviewed entry and its reviewed assets. For example:

```powershell
git status --short
git add -- _projects/my-project.md
git diff --cached
git diff --cached --stat
git commit -m "Publish my-project documentation"
```

If the entry uses images, stage the exact reviewed asset files as well.
Check the staged diff and file list before committing. Do not push until the
public review is complete. We will configure the launch workflow separately.

## Maintaining existing publications

Make meaningful updates to the existing entry instead of creating a duplicate.
Keep its filename and original date stable, update `updated`, refresh the
description and status if needed, and add a short dated update-history note.
Use project release numbers when they exist; do not invent them merely for
the website. A separate field note can document a specific experiment or
lesson while linking back to the longer-lived project.
