# Contributing to DistroDB

Thanks for wanting to help grow DistroDB! There are two kinds of contributions:

- **Distro data & assets** (adding a distro, fixing wrong info, updating a logo/screenshot) - covered below.
- **Code** (features, bug fixes, UI) - standard fork → branch → PR workflow, see the root [README](README.md#-contributing).

## Why this isn't a normal pull request

Distro data used to live in `distros.json` and could be edited via PR. It has since moved to
**Payload CMS** (Postgres-backed, `apps/cms`), which powers live features like on-demand cache
revalidation and image storage in S3. That data is no longer read from the repo at runtime, so a
PR editing `distros.json` won't change anything on the site - the CMS admin is restricted to the
core team, so instead of editing the database directly, contributions go through a **review queue**:
you submit a suggestion, a maintainer verifies it and applies it in the CMS.

## Fixing existing distro data

Wrong version number, dead link, outdated package manager, etc.? Two options, pick whichever fits:

1. **"Suggest a change" button (fastest)** - open the distro's page on
   [distrodb.xyz](https://distrodb.xyz), click **Suggest a change** near the top, and fill in the
   field + correct value. This goes straight to the maintainers.
2. **[Data correction issue](https://github.com/NSWEB-OU/distrodb/issues/new?template=data-correction.yml)** -
   use this instead if you want a public paper trail, the fix touches multiple distros/fields, or
   you're already filing a GitHub issue for something else.

## Adding a new distribution

Check the [requirements](#requirements-for-new-distros) first, then open a **[new distro issue](https://github.com/NSWEB-OU/distrodb/issues/new?template=new-distro.yml)**
and fill in the form. The fields map directly to the **Distros** collection in the CMS:

| Field                         | Notes                                                                                    |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| `slug`                        | URL-friendly, unique, e.g. `my-distro`                                                   |
| `name`                        | Display name                                                                             |
| `description`                 | One-sentence summary                                                                     |
| `longDescription`             | Full overview                                                                            |
| `tags`                        | See [/glossary](https://distrodb.xyz/glossary) for the vocabulary                        |
| `base`                        | Base distro, if any (blank if independent)                                               |
| `desktopEnvironments`         | List of available DEs                                                                    |
| `packageManager`              | e.g. `apt`, `dnf`, `pacman`                                                              |
| `initSystem`                  | e.g. `systemd`, `runit`, `OpenRC`                                                        |
| `architecture`                | e.g. `x86_64`, `ARM64`                                                                   |
| `releaseModel`                | `fixed`, `rolling`, or `semi-rolling`                                                    |
| `latestVersion`               | Current version                                                                          |
| `releaseDate`                 | ISO date                                                                                 |
| `website`, `docs`, `download` | Links                                                                                    |
| `distroSea`                   | Optional - slug on [distrosea.com](https://distrosea.com) if it can be test-driven there |
| `highlights`                  | Optional key features                                                                    |
| `difficulty`                  | `beginner`, `intermediate`, or `advanced`                                                |

A maintainer reviews the submission (requirements, accuracy, duplicate check, tag conventions) and
creates the entry in the CMS once it's ready.

### Requirements for new distros

Being listed on DistroDB tells people a distro is reasonable to try, so we check a few things first.

**Every distro needs:**

- **A real difference from its base.** Its own packages, tooling, defaults or audience. A wallpaper and
  theme on top of another distro isn't enough.
- **An installable release.** A public download with SHA-256 checksums (or signatures) published on
  the project's own site or repo.
- **Public source** for everything the project adds: build scripts, configs, installer, custom apps.
- **Security updates** that reach installed systems, including the kernel. Say in the issue how they
  are delivered.
- **Accurate claims.** Features, supported hardware and requirements must match what's in the release.

**New and small projects also need** (roughly: under a year old, or one or two maintainers):

- **At least 3 months of public history** since the first release, with more than one release.
- **Signs of use by people other than the author**, such as bug reports, forum threads, reviews or
  outside contributors.
- **An image that can be traced to its source.** Ideally a public CI build. Otherwise, build steps that
  work on a clean machine.
- **Proof of a full install.** A video or screenshots of the released image: install, reboot, log in
  with the password you set, open the desktop, run a system update. A VM is fine.

**We don't list distros that:**

- have known, unfixed security problems in their own code or defaults, such as passwordless admin
  accounts left after install or a lock screen that can be bypassed
- contain malware, hidden telemetry or undisclosed remote access
- imitate another project's name or branding
- are abandoned at the time of submission

If you are the author, please say so in the issue. It doesn't count against you.

**What happens next:** a maintainer reviews the submission and either adds it, puts it on hold with a
list of what to fix, or closes it with a reason. We may look through the source, but this is not a
security audit, and a listing is not a security guarantee. If a project is just too new, you're welcome
to submit it again later. Distros that stop meeting these requirements can be marked or removed.

### Logo & screenshots

Attach images directly to the issue (drag-and-drop into the form - GitHub hosts them and drops in
a link). Guidelines:

- Logo: `.png`, `.webp`, `.svg`, or `.jpg`; transparent PNG/SVG preferred.
- Screenshots: `.webp` recommended, 16:9 aspect ratio (e.g. 1920x1080), 1-3 images.

Once approved, a maintainer uploads them to the `media` collection (S3-backed) and links them to
the distro entry.

## For maintainers: applying approved submissions

- CMS admin: `http://localhost:3001/admin` (collection: **Distros**), or the production admin URL.
- All fields from the tables/forms above map 1:1 to `apps/cms/src/collections/Distros.ts`.
- Version bumps found by the daily check wait in **Version Checks**: **Accept** a row to update the
  distro, or **Reject** it to skip that version (see PROJECT_CONTEXT.md, Version Checks).
- Uploads go through the `img` (single) and `screenshots` (`hasMany`) fields on the distro entry,
  which reference the `media` collection.
- `apps/web/lib/data/distros.json` is kept only as the original seed source
  (`pnpm --filter @distrodb/cms seed`) - it is not read at runtime and should not be edited to
  reflect new contributions.
- Legacy images from `apps/web/public/repos/[slug]/` were migrated into `media` via
  `pnpm --filter @distrodb/cms migrate:media` (`apps/cms/src/scripts/migrate-media-to-s3.ts`);
  `apps/web/public/repos/_example/` remains as a historical reference only.
