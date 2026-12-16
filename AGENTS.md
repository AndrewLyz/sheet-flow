## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo (`GLOSSARY.md` at root, `docs/adr/`). See `docs/agents/domain.md`.

## Deployment

When the user asks to push the project, complete all three steps in order:

1. Verify `node --test tests/*.test.mjs` passes (confirms `APP_VERSION` in `sw.js` and `app.js` match in `x.xx.x.x` format).
2. Run `git push` to publish the frontend to GitHub Pages.
3. If `gas/.clasp.json` exists locally AND `gas/Code.gs` or `gas/appsscript.json` changed in the commits being pushed (`git diff @{u}..HEAD -- gas/Code.gs gas/appsscript.json` is non-empty, or the user explicitly requests a GAS deploy), deploy Apps Script from `gas/`:
   - Run `clasp push -f`.
   - Find the active versioned Web App deployment ID (the non-`@HEAD` entry) via `clasp list-deployments` — keep script and deployment IDs out of tracked files.
   - Redeploy in place with `clasp deploy -i <deploymentId> -d "SheetFlow v<APP_VERSION>"` so the `/exec` URL stays unchanged.
   - Otherwise skip Apps Script deployment so pure frontend changes do not consume Apps Script versions.

## Browser verification

- Always render user-facing previews and final settled screenshots through **`preview.html`** (renders `./index.html?safeArea=iphone15pro` at `393×852` inside an iPhone 15 Pro phone bezel with simulated `59px` Dynamic Island and `34px` Home Indicator safe areas) on a desktop viewport framing the full bezel (e.g. `1024×960` or `1280×960`).
- Use **`393×759`** (and `375×667` compact check) when asserting direct `index.html` responsive bounds, then settle the preview tab on `preview.html` showing the main Ledger view unless the user asks for another state.
