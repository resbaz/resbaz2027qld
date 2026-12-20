# ResBaz QLD 2027

**22–24 June 2027 · Sir Samuel Griffith Centre · Griffith University, Nathan campus**

This repository builds the conference website with Eleventy and Node.js. The source of truth is YAML in `_config.yml` and `_data/`. GitHub Actions checks each pull request to `main` and publishes the successful build from `main` to GitHub Pages.

[Set up GitHub Pages](SETUP.md) · [Edit the program](EDITING.md) · [Design and maintenance notes](MAINTENANCE.md)

## Quick start

Install Node.js 24 LTS and Git. In the folder containing `package.json`, run the following commands.

```sh
npm ci
npm run dev
```

Open [localhost:8080](http://localhost:8080/). Save a file to rebuild. Stop with **Ctrl+C**. On Windows, `npm.cmd` works in PowerShell even when `npm.ps1` is blocked.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Preview the current public configuration at [localhost:8080](http://localhost:8080/). |
| `npm run demo` | Explore fictional examples at [localhost:8081](http://localhost:8081/). |
| `npm run preview` | See all populated 2027 sections, including those awaiting release, at [localhost:8082](http://localhost:8082/). |
| `npm run validate` | Check the YAML, IDs, files and bookings. |
| `npm run check` | Validate, run tests, build and verify internal links. |
| `npm run check:pages` | Build all three modes under a simulated GitHub project path. |
| `npm run build` | Generate and verify the public site in `_site/`. |

## What is ready to publish?

The starting point is the approved announcement design. The real 2027 lists are empty. Historical highlights come from `_data/archive.yml`. Examples live separately in `examples/program/`. Read [the release instructions](EDITING.md) before switching on new sections.

Only put material cleared for public use in this project. A public repository exposes its source and history. All files under `src/assets/` are copied to the site, even when their associated section is hidden.

Keep generated files out of Git. Commit `package-lock.json` and the hidden `.github/` folder. This is a standalone project for 2027. The [2026 archive](https://resbaz.github.io/resbaz2026qld/) remains separate.
