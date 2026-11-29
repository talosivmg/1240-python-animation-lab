# Owner guide

[Open the Python Animation Lab](https://talosivmg.github.io/1240-python-animation-lab/)

## Publish and maintain

GitHub Pages serves `main` → `/docs`. The site is plain HTML, CSS and JavaScript. Open **Settings → Pages** to inspect the source and **Actions → pages build and deployment** to check a release. A successful repository commit and a successful public deployment are separate events.

| Location | Responsibility |
|---|---|
| `docs/workspace.html`, `docs/workspace.js`, `docs/workspace.css` | Full-lab catalog, sidebar, iframe, keyboard and narrow-screen layout |
| `docs/labs/*.html` | Published copies of the six full animations. See the WO-003 fidelity matrix before editing. |
| `docs/index.html`, `docs/gallery.js` | Lesson cards, topic filter and the short interactive sorting demonstration |
| `docs/lessons/*.html` | Six stable direct links, introductory text, accessible labels and scenario choices |
| `docs/traces.js` | Worked scenarios, source lines, values, directed links, predicted answers and explanations |
| `docs/player.js`, `docs/lab.css` | Playback, custom inputs, keyboard behavior, responsive layout and accessible state |
| `docs/field-notes.html`, `docs/about.html` | Printable reference, credits and the scope of the public adaptation |
| `animations/` | Preserved intake. These files are outside the Pages publication directory. |

When a script or stylesheet changes, update its version in the HTML references in the same commit. When adding a scenario, keep the scenario menu in the corresponding HTML aligned with the array in `traces.js`. Use project-relative links. Preview a change at desktop and phone widths, test forward and back, select another scenario and reach its last step, and verify the live site from a returning browser.

## Synchronize the owner clone

Run these commands in the owner's ordinary PowerShell after a connector update.

```powershell
Set-Location -LiteralPath 'C:\Projects\1240-python-animation-lab'
git status --short --branch
git fetch origin
git log --oneline --left-right HEAD...origin/main
```

If the working tree is clean and every listed commit is on the remote side (`>`), run `git pull --ff-only origin main`. Check `git status --short --branch` and compare `git rev-parse HEAD` with `git rev-parse origin/main`. If the tree has edits, incoming paths collide with untracked files, or both sides have commits, preserve the files and reconcile with the owner before updating. The developer uses the connector for authorized remote commits. The owner performs local Git writes.

## Recovery

The frozen tag `pre-development-baseline` resolves to `0600bccb6d77ca145d7ef37cad8496ea22a30ecd`. It captures the originals and the completed technical assessment before the website existed. Inspect it using `git show --no-patch pre-development-baseline`. Keep the tag in place.

To recover a prior **working website**, choose a known-good website commit from the development log. In a clean, synchronized owner clone, create a recovery branch from current main, restore only `docs/` from that known-good commit, and review the staged diff. Commit and use a pull request so recovery adds history. Restoring the pre-development tag’s contents would not produce a working site because that release predates `docs/`. To take the site offline, use the repository's Pages settings to unpublish it.

## Original operating note

Pull approved remote changes before editing locally. Add original HTML and assets only after checking public-sharing suitability. Describe changes to the developer; approve staging, commit and push. Use planning chat to approve work orders and dashboard chat to view status. Local execution permissions remain unverified.
The hybrid protocol above supersedes the initial local-permissions note.

## Full-animation workspace
The six `.lab-link` entries in `docs/workspace.html` map stable lab IDs to their full and quick-lesson paths. To change a lab, compare its published copy with the preserved source in `animations/`, then test both the frame and standalone route. Test sidebar collapse, mobile pan, playback, sound toggles and the code listing. For a scoped rollback to the previous quick-learning website, the additional recovery branch `recovery/wo-002-release` holds the published WO-002 state at `7aae012941e0c517379be5c6a91915759b846028`. Apply the recovery process above on a new branch, without moving either checkpoint.
