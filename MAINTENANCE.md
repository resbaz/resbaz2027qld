# Technical notes for maintainers

## Why Eleventy?

This project has a static HTML design, a changing set of structured records and GitHub Pages hosting. Rendering HTML at build time keeps the public site independent of a server or database. JavaScript in the browser handles the menu, calendar dialogue, search and filters. The session and speaker text is in the page source.

| Option considered | Fit for the committee |
| --- | --- |
| [Eleventy](https://www.11ty.dev/docs/) | Selected. Reuses the existing markup, supports YAML, and runs validation and template generation in the same Node.js environment. |
| [Astro](https://docs.astro.build/en/guides/content-collections/) | Strong typed content collections and component support. A good fit if a future site needs many interactive components. This design can use ordinary HTML templates. |
| [Hugo](https://gohugo.io/content-management/data-sources/) | Supports YAML and a fast single-binary build. The room and speaker conflict rules would require Go template logic or an additional validation step. |
| [2026 Jekyll project](https://github.com/resbaz/resbaz2026qld) | A familiar workflow with Ruby, Bundler and Liquid. The new repository keeps the content separation and uses one Node toolchain for the site and automated checks. |

## Moving from the 2026 project

| Earlier convention | 2027 approach |
| --- | --- |
| `bundle exec jekyll serve -w` | `npm run dev` watches the configuration, data, templates and assets. |
| `_config.yml` | Same filename with a smaller schema, published-section switches and venue settings. |
| `_data/speakers.yml` with numeric IDs, split names and `rockstar` | One display name, stable text ID and optional `featured` flag. |
| `_data/sessions.yml` with `subtype`, `complexity` and `presentation` | `type`, `level` and a list of labelled `resources`. |
| Ordered tracks, arrays of numeric session IDs and `000` placeholders | One room map and one booking per session occurrence. Empty rooms need no entry. |
| Liquid layouts and includes | Nunjucks in `src/` and `src/_includes/`. |
| Ruby gem configuration and source branch hosting | Pinned npm dependencies and a GitHub Actions workflow that uploads only `_site/`. |

The data format is a deliberate redesign. Pasting the entire old YAML corpus into the new files will fail validation. The old sessions and attendee information have not been recast as 2027 content. Historical examples are separate. The previous blog, XML feed, analytics and printout templates were outside the approved home page. There is no page or XML file to update manually when the program changes.

## Build pipeline

1. `scripts/schema.mjs` defines the accepted records. `scripts/content.mjs` loads the YAML, validates references and conflicts, applies release switches and produces the linked view used by all templates.
2. `eleventy.config.js` registers the data, watches source files, escapes template values and copies assets. `src/index.njk` renders the announcement. Directories use `src/_includes/directory.njk` and shared page chrome.
3. `src/calendar.11ty.js` generates the all-day event. `src/program.11ty.js` generates the timetable download when released. Always create internal URLs with Eleventy’s `url` filter to retain the Pages subdirectory.
4. `scripts/check-site.mjs` parses generated HTML, checks internal links, fragments, duplicate IDs and referenced local assets. It skips external network requests. `scripts/check-pages.mjs` tests three modes under a representative project path.
5. Pull requests to `main` have a read-only check. A successful push or manual run on `main` starts a fresh public build using the path reported by `actions/configure-pages`. The deployment job has the Pages and identity permissions. Only the generated site artifact is deployed.

## Maintenance tasks

- Commit the lockfile with every approved dependency change. The Dependabot configuration groups routine npm updates and checks action pins monthly. Review proposed updates and the test suite before merging.
- After changing the field schema, run `npm run schemas` and commit the updated `schemas/` JSON files for VS Code. Update the content guide and tests as appropriate.
- To test another Pages path in PowerShell, set `$env:PAGES_BASE_PATH = '/another-name'`, run `npm.cmd run build` and clear it with `Remove-Item Env:PAGES_BASE_PATH` before returning to local development. The standard GitHub workflow sets this automatically.
- For a new edition, review all event copy, example dates, archive records, current permissions, test fixtures, the Brisbane time zone and the venue illustration. Preserve old published pages in their original repository.
- The local development server is for testing. Keep it on a trusted machine and avoid exposing it to the internet. The public repository and the copied assets are readable independently of section switches.

## Sources, credits and reuse

The organising team supplied the ResBaz logo and the initial 2027 brief. The Nathan illustration and homepage styling come from the approved design. The illustration is an artistic interpretation using a [photographic reference of N78](https://buildingcertifiersaustralia.com/portfolio/n78/). Refer to the official map for directions.

- [2027 event listing](https://ardc.edu.au/event/resbaz-queensland-2027/) and [ResBaz QLD](https://www.linkedin.com/showcase/resbaz-qld/).
- [2026 website](https://resbaz.github.io/resbaz2026qld/) and [2026 source](https://github.com/resbaz/resbaz2026qld/tree/gh-pages). The archived workshop examples, portraits and sponsor marks are based on that project. Its template credits Project Zeppelin and Sam Kavanagh. The repository licence is retained at `src/assets/2026/LICENSE.txt`. Confirm individual image and brand permissions before publication.
- DM Sans is distributed with the SIL Open Font License at `src/assets/OFL.txt`.
- [Griffith campus map](https://www.griffith.edu.au/__data/assets/pdf_file/0038/1259993/26MAP_GEN_NAT_2.pdf). Update the grid reference if you switch map editions.
- [Eleventy local development](https://www.11ty.dev/docs/), [custom data](https://www.11ty.dev/docs/data-custom/) and [project URL handling](https://www.11ty.dev/docs/filters/url/).
- [GitHub local repository import](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github), [Pages source settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) and [custom deployment workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).
- [Node.js releases](https://nodejs.org/en/about/previous-releases) and [npm clean installs](https://docs.npmjs.com/cli/v11/commands/npm-ci/).
