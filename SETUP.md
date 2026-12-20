# Set up ResBaz QLD 2027 on GitHub

The guide assumes Windows, PowerShell, GitHub.com and a new repository called `ResBazQLD2027`. You can complete the local preview before creating anything on GitHub. Use the **2027 source ZIP** for these steps. The earlier static website ZIP has no build tools.

## 1. Install the tools

1. Install **Node.js 24 LTS** from [Node.js](https://nodejs.org/en/download). Select the Windows installer for your computer and include npm. GitHub Actions reads the same major version from `.nvmrc`.
2. Install [Git for Windows](https://git-scm.com/install/windows). Keep Git Credential Manager available for GitHub authentication.
3. Optionally install [Visual Studio Code](https://code.visualstudio.com/) and the [YAML extension by Red Hat](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml). The repository includes field suggestions and validation for the YAML files.
4. Open a **new** PowerShell window. Check all three commands return a version.

```powershell
node --version
npm.cmd --version
git --version
```

Expect `v24.x.x` for Node. The `.cmd` suffix runs npm without changing PowerShell’s execution policy. On macOS or Linux use `npm` in place of `npm.cmd`. No Ruby, Bundler, Jekyll, Docker or global Eleventy installation is needed.

## 2. Unpack the project

Use File Explorer to extract the ZIP to a new local folder. The archive already contains a top-level `ResBazQLD2027` directory. For example, extract it into `C:\Projects`. Avoid nesting it inside your 2026 checkout.

Open the extracted directory that directly contains `package.json`. Right-click a blank area and choose **Open in Terminal**, or adjust the first command below to match your path.

```powershell
Set-Location -LiteralPath 'C:\Projects\ResBazQLD2027'
Get-ChildItem -Force
Test-Path -LiteralPath '.\.github\workflows\pages.yml'
Test-Path -LiteralPath '.\package-lock.json'
```

Both checks should return `True`. If one returns `False`, check for an extra nested directory. Open this same folder in VS Code using **File → Open Folder**.

## 3. Run the website before committing

Install the exact versions in the lockfile and start the development server.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [http://localhost:8080/](http://localhost:8080/). Leave PowerShell running. If the port is occupied, use the URL Eleventy prints. Do not open the generated HTML by double-clicking it.

**Verify live editing.** Change a word in `tagline` in `_config.yml`. Save it. The browser should refresh and show your change. Undo the edit and save again. This is the replacement for `bundle exec jekyll serve -w`. No commit is involved.

Press **Ctrl+C** in PowerShell to stop the server. If prompted to terminate a batch job, confirm. Use these commands from the same directory on later visits. Repeat `npm.cmd ci` after pulling a changed lockfile or setting up a fresh clone.

## 4. Try the sample timetable

```powershell
npm.cmd run demo
```

Open [the example schedule](http://localhost:8081/schedule/). Search for **Python**, choose **Tuesday 22 June**, then follow the workshop title and presenter link. There should be one matching booking for that day. Clear the filters to see the parallel sessions and repeated workshops.

The green banner identifies fictional data from `examples/program/`. The demo uses separate output. **Ctrl+C** stops it.

When your own 2027 files contain entries, use `npm.cmd run preview` and open [localhost:8082](http://localhost:8082/) to review them with all populated sections visible. Use `npm.cmd run dev` for the public view. A file saved locally goes to GitHub only after you commit and push.

## 5. Check the site

Stop the preview servers before running these commands because the build regenerates their output folders.

```powershell
npm.cmd run check
npm.cmd run check:pages
```

Expect all tests to pass, then a link check for each build. The second command uses the simulated path `/ResBazQLD2027/`. The development command rebuilds at the local root the next time you run it.

Review the conference contact, venue map, archived portraits, sponsor logos, registration status and external form before publishing. The checks validate internal links and structure. They cannot confirm that visitors can open every external service or that image permissions are current.

## 6. Create an empty repository

1. Sign in at [github.com/new](https://github.com/new).
2. Select the **owner**. Choose `resbaz` if your account can create repositories there. A personal account works for testing.
3. Set the repository name to `ResBazQLD2027`. Keep the exact case consistent when sharing the URL.
4. For a public conference site using GitHub Free, choose **Public**. Confirm organisational approval first. Private repositories require a suitable plan for Pages, and site visibility can differ from repository visibility.
5. Leave **README**, **.gitignore**, and **licence** initialisation off. Choose **Create repository**.
6. Copy the HTTPS address from **Quick setup**. Under the ResBaz organisation it would be `https://github.com/resbaz/ResBazQLD2027.git`.

If the repository already contains commits, use the existing-repository procedure in the troubleshooting section. Do not force-push over existing work.

## 7. Connect your local folder

In the extracted project root, start a Git history on `main`. This first small commit gives GitHub a default branch before you configure Pages.

```powershell
git init -b main
git config user.name
git config user.email
```

If your commit name or email is missing, set it for this repository. Replace both example values first. You can use your GitHub-provided no-reply email.

```powershell
git config user.name "Your Name"
git config user.email "you@example.org"
```

When prompted by the next block, paste the exact HTTPS address copied in step 6. Check the owner and repository shown by `git remote -v` before you push.

```powershell
$RepositoryUrl = Read-Host 'Paste the HTTPS address of your new GitHub repository'
git remote add origin $RepositoryUrl
git remote -v
git add -- .gitignore .gitattributes
git commit -m "Initialise ResBaz QLD 2027 repository"
git push -u origin main
```

Complete any browser sign-in Git Credential Manager requests. Refresh the repository page. At this stage the two Git settings files are the only committed files.

## 8. Enable GitHub Pages

1. Open the new repository’s **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. The supplied `.github/workflows/pages.yml` already contains the workflow. Skip the suggested starter templates.
4. If your organisation restricts Actions, ask its GitHub administrator to permit the official actions used here. The workflow uses the repository’s built-in token and GitHub’s deployment identity. No personal access token or custom secret belongs in the project.

## 9. Publish the website

The following commands stage the project. Inspect the list before committing.

```powershell
git add -- .
git status --short
git diff --cached --stat
git ls-files .github/workflows/pages.yml package-lock.json _config.yml
```

Check the workflow, templates, assets, YAML and lockfile are present. The folders `node_modules`, `_site`, `_demo` and `_preview` should be absent. Exclude private notes, unapproved data and confidential documents. Everything staged in a public repository is public, including the source for hidden sections.

When the list is correct, publish the announcement.

```powershell
git commit -m "Add ResBaz QLD 2027 conference website and Pages workflow"
git push origin main
```

1. Choose **Actions → Check and publish ResBaz** and open the latest run.
2. Confirm **Validate and test**, **Build public site** and **Publish to GitHub Pages** all succeed.
3. Open the deployment link or **Settings → Pages → Visit site**. For the example organisation and repository, the expected address is [https://resbaz.github.io/ResBazQLD2027/](https://resbaz.github.io/ResBazQLD2027/). The deployment link is authoritative.
4. Verify the logo, building artwork, mobile menu, event dates, contact information, calendar download and Get involved link. Check the site in a private browser window as well.
5. If the first run predated the Pages setting, choose **Actions → Check and publish ResBaz → Run workflow**, select `main` and start it again.

GitHub reads the actual Pages path at build time. No `baseurl` edit, `gh-pages` branch or manual upload of the generated HTML is required.

## 10. Make subsequent changes

For team editing, start from an up-to-date `main` with a clean working tree. Give each branch a distinct name.

```powershell
git status
git switch main
git pull --ff-only
git switch -c program/first-workshops
npm.cmd run preview
```

Edit the YAML and inspect [localhost:8082](http://localhost:8082/). Press **Ctrl+C**. Set the relevant `publish` switches in `_config.yml` only when approved. Start `npm.cmd run dev` to verify the exact public view and stop it again. Then run the checks.

```powershell
npm.cmd run check
npm.cmd run check:pages
git status --short
git diff
```

For a program change, the next block stages the content and assets. Adjust the paths to include only intended changes. Review staged files, especially new images. Use a unique branch name for the next change.

```powershell
git add -- _config.yml _data src/assets
git diff --cached --stat
git commit -m "Update conference workshops and speakers"
git push -u origin program/first-workshops
```

On GitHub choose **Compare & pull request**, target `main` and review the checks. Pull requests run validation without deploying. Merging into `main` triggers publication. If the team permits direct pushes to `main`, those publish too.

## Troubleshooting and recovery

| Symptom | What to do |
| --- | --- |
| `npm.ps1` is blocked | Use `npm.cmd` as shown above. Leave the execution policy unchanged. |
| `node`, `npm.cmd` or `git` is unknown | Check installation and open a new terminal. |
| npm cannot find `package.json` | Run `Get-Location` and `Get-ChildItem -Force`. Enter the directory with the lockfile. |
| The local page is stale | Check the terminal for a YAML error, fix it and save. If the watcher stopped, rerun the command. Confirm which port and mode you opened. |
| Port 8080 is busy | Try `npm.cmd run dev -- --port=8090` and open [localhost:8090](http://localhost:8090/). |
| The data is valid but still hidden | Check `publish` and compare `run preview` with `run dev`. Editing the examples affects only demo mode. |
| A build reports an unknown speaker or room | Compare the exact ID against `speakers.yml` or the `rooms` block. Numeric positions from 2026 are not valid IDs. |
| Actions does not run | Check the workflow was committed at the repository root, the branch is `main` and Actions is enabled. For a feature branch, open a pull request. |
| Configure Pages fails | Check the Pages source is GitHub Actions, plan eligibility and organisation permissions. Rerun the workflow from `main`. |
| A public asset returns 404 | Check filename case, the deployed URL and `git ls-files src/assets`. Use the URL filter in templates. |
| The push is rejected | Check the owner, write access, branch rules and remote commits. Use a pull request if required. Never overwrite someone else’s work with a force push. |

**Existing repository.** Clone it into a separate folder, create a branch and copy the extracted project contents including hidden files into that clone. Compare any existing workflow and configuration before replacing files. Keep the clone’s `.git` directory. Follow steps 3–5 and 8, then submit a pull request. The supplied workflow expects `main`. Adjust its branch references consistently if the organisation uses another default branch.

**Rollback.** For a merged pull request, use its **Revert** option to create a reversal, review it and merge. For a single ordinary commit on `main`, use `git revert COMMIT_SHA` on a fresh branch, check locally and submit that branch for review. Avoid rewriting shared history.

**New colleague.** Clone the repository using **Code → HTTPS** and `git clone`, open the clone, run `npm.cmd ci` and `npm.cmd run dev`. There is no need to initialise a second repository or repeat Pages setup.
