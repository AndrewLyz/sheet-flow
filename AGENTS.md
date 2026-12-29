## Agent skills

### Issue tracker

Issues and specs live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five canonical roles (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context repo (`GLOSSARY.md` at root, `docs/adr/`). See `docs/agents/domain.md`.

## Deployment

When the user asks to push the project, complete both steps in order:

1. Verify `node --test tests/*.test.mjs` passes (confirms `APP_VERSION` in `sw.js` and `app.js` match in `x.xx.x.x` format).
2. Run `git push` to publish the frontend (including `src/config/sheetSchema.js` auto-synced headers) to GitHub Pages.

SheetFlow no longer depends on Google Apps Script (GAS); schema updates take effect automatically on the next client sync via Google Sheets API v4.

## Browser verification

- Always render user-facing previews and final settled screenshots through **`preview.html`** (renders `./index.html?safeArea=iphone15pro` at `393×852` inside an iPhone 15 Pro phone bezel with simulated `59px` Dynamic Island and `34px` Home Indicator safe areas) on a desktop viewport framing the full bezel (e.g. `1024×960` or `1280×960`).
- Use **`393×759`** (and `375×667` compact check) when asserting direct `index.html` responsive bounds, then settle the preview tab on `preview.html` showing the main Ledger view unless the user asks for another state.
