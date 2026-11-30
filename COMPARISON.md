# Classic app and React app: comparison

This records a screen-by-screen comparison of the classic app (`classic-serve/index.html`, version 2026.11.27-14) with the React app (`tracker-react`, version react-1.0.0). Both start from the same seed data (`tests/fixtures/sample-seed.js`), and every action runs in a fresh browser context, so one action cannot affect the next.

## Result

- **Crawl:** all 403 controls the crawl found ran in React. Classic ran 402 of 403; the one it did not reach is a To-do control. React adds one control: the keyboard reorder handle in To-do "My order". Nothing classic shows is missing in React, apart from two cases that are expected: the version string, and the Edit and Delete entry buttons, which React swaps for its inline editor while a log entry is being edited.
- **Named controls (probe):** 19 of 23 behave the same in both apps. The four differences are identity or intentional (see the probe section).
- **Tap targets at 390 px:** React has 3 controls under 44 px, all Settings checkboxes, each inside a 44 px row. Classic has 134 such controls across the six tabs.
- **Layout:** neither app scrolls sideways at 320, 390, 768 or 1280 px.
- **Tests:** unit 243/243, parity 193/193, end-to-end 131/131, strict type check clean.

## How it was checked

- **Crawl** (`ci-sim/crawl/crawl.spec.ts`): every tab (Home, Goals, To-do, Money, Vault, Settings) at 320, 390, 768 and 1280 px. It clicks every visible control, then the controls each one opens, two levels deep, following up to 15 controls per page and 240 action paths per tab. It never clicks a control whose name matches the `DENY` list in that file (words such as delete, reset, remove, clear, import, export, copy, share, update, check, backup, sign in, restore, undo, pay and emergency).
- **Named-control probe** (`ci-sim/probe4/denied.spec.ts`): 23 of the skipped controls were clicked one at a time in each app, each in a fresh context, and what appeared was recorded.
- **Money** is the same tally app in both apps. In React it sits in an iframe; in classic it is an iframe written with `srcdoc`. The crawl compares it inside the frame in both apps.
- **Build:** the sandbox cannot install Vite (no network), so the build uses an esbuild stand-in. It writes `index-<hash>.js` and `index-<hash>.css` names, as Vite does, because the update check looks for them. The real Vite build in CI was not run here.

## Fixed in this pass (React changed to match classic)

- **Settings gear on Money and Vault.** It was missing in React. Every main tab now shows it. Money's gear opens Money's own settings, as in classic; Vault's gear opens Vault settings. `tests/e2e/back.spec.ts` checks the gear on every main tab.
- **Tap targets of at least 44 px** (`src/styles/polish.css`). Goals sub-tabs were 41 px tall, Money's Plan sub-tab was 39 px wide, to-do rows on Home were 40 px tall, and the Back link was 37 px tall. All now meet 44 px. The ✓ button keeps its 26 px circle, but its tap area is a 44 px square. Chips, segmented buttons, small buttons, close buttons, list rows and disclosure headings are 44 px tall.
- **To-do "My order" reorder.** The ▲▼ buttons are removed. They squeezed the to-do text into a narrow column, and classic has no such buttons. The ⠿ handle is now focusable: press ↑ or ↓ to move the row one place, and focus stays on the handle. Dragging still works with a mouse, touch or pen.
- **Home: "Coming up" card** uses the default cursor, as in classic. It is not clickable.
- **Home: backup card** backs up everything in one tap, as classic's "Back up everything · 1 tap" does.
- **Goals CSV export** shows "N goals exported", as in classic.
- **Check for update** uses classic's messages ("You have the latest version (…)" and "Couldn’t check — are you online?"). Each app reports its own version.
- **Settings › Theme:** "Automatic" and "Night comfort" wrap on phones up to 380 px wide (`src/styles/fixes.css`). Classic's labels clip at 320 px (found in the earlier responsive pass).

## Intentional React-only additions (kept)

- **Assistant settings (⚙)** in the assistant sheet: an opt-in online data-analyst mode. It is off by default and uses the user's own API key. The offline assistant is unchanged. Classic's assistant is offline only.
- **Keyboard reorder:** ↑ and ↓ on the ⠿ handle, described above. Classic's ⠿ cannot be focused.
- **Inline editor for goal log entries.** Clicking ✎ opens an editor in place (amount, date and note, with Save changes and Cancel). Classic's ✎ does nothing visible (see classic issues).
- **New tags box** in the to-do form: type new tags separated by commas. Classic lists only tags that already exist and tells you to create them in To-do settings.
- **Focus in sheets:** a sheet moves focus into itself when it opens, keeps Tab inside while it is open, and returns focus to the control that opened it when it closes. Classic sets focus only in a few sheets (for example search and the new to-do sheet).
- **Delete all goals:** React's confirmation says "You can undo right after.", and its toast offers **Undo**. Classic has no Undo, and its confirmation says "This cannot be undone.", which is accurate for classic.
- **Excel export fallback:** when the Excel writer cannot load, React says "Excel reader needs internet once — saved as CSV instead". Classic saves the same CSV, but shows only "7 goals exported" (see classic issues).
- **Excel import hint:** React says "Excel reader needs internet once. Save the sheet as CSV to import offline." Classic says "Couldn't read that file — check your internet and try again."

## Identity differences (expected)

- **Version:** classic shows 2026.11.27-14; React shows react-1.0.0. "Check for update" reports each app's own version.
- **Settings pages:** to-do settings and Vault settings open as sheets in React. In classic they are full pages with the same contents. Money's settings open inside the Money frame in both apps.

## Named controls (probe)

19 of 23 behave the same in both apps. They cover the copy actions, export to CSV, import, restore, share, the backup card, the emergency controls, the reminders banner, clearing completed to-dos, deleting a log entry, updating a level goal, the haptic toggle and the Home goal cards.

Four differ:

| Control | React | Classic | Why |
|---|---|---|---|
| Check for update | "You have the latest version (react-1.0.0)" | "… (2026.11.27-14)" | Identity: each app reports its own version |
| Delete all goals | Confirm ends "You can undo right after."; toast offers Undo | Confirm ends "This cannot be undone."; no Undo | Intentional: React adds Undo |
| Export goals to Excel (offline) | "Excel reader needs internet once — saved as CSV instead" | "7 goals exported" | Intentional: React keeps the explanation |
| Assistant (💬) | Extra "Assistant settings" button | No such button | Intentional addition. The probe lists only the first six buttons, so it also drops React's sixth chip from its listing. The crawl compares the full set and finds every classic chip in React. |

## Differences still open

- **Settings checkboxes** (Haptic feedback, Soft sounds, and the Settings toggle for the Home daily-motivation card) are 22 px squares inside 44 px rows. The row is the tap target, but the square itself is smaller than 44 px.
- **Crawl limits:** Goals and To-do reached the 240-path cap, so not every control two levels deep was followed. One To-do control in classic was not reached.
- **Not clicked by the crawl or the probe:** the to-do row "Pay electricity bill", the Goals control "Update current value", and three Money-frame buttons ("Dismiss", "Make a copy of this record", "Save a copy"). Their names match the `DENY` list, so they were skipped.
- **Money "+" button** floats over the bottom rows and, on wide screens, can cover a row's copy icon until the list is scrolled. The Money page is shared by both apps. Found in the earlier responsive pass; not re-checked here.
- **Not verified here:** real phones and tablets, OS large-text settings, the Vite/CI pipeline, the Excel writer itself (the SheetJS CDN was unreachable from the sandbox), and the online assistant (tested only against a mock API).

## Classic issues noticed (classic was not changed)

- **Edit entry (✎) on a goal's log** does nothing visible. It sets a flag and re-renders only the sheet layer, so the page stays as it was. React opens an inline editor.
- **Offline Excel export** saves a CSV, but the success message ("7 goals exported") replaces the explanation, so the user is not told the file is a CSV. React keeps the explanation.
- **Small tap targets at 390 px:** 18 on Goals, 18 on Home, 10 on Money, 25 on Settings, 33 on To-do and 30 on Vault.
- **Settings › Theme** labels clip at 320 px (found in the earlier responsive pass).
- **New-goal form** shows "Money set aside ₹0 of ₹900" from an unrelated money goal (found in the earlier responsive pass; not re-checked here).

## Reproduce

The build, crawl, probe and compare scripts (`vbuild/`, `ci-sim/`, `verify/`) live in the working folder beside `tracker-react`, not in this zip.

```
cd scratchpad
node vbuild/build.mjs                                  # React build into vbuild/dist (esbuild stand-in for Vite)
cd tracker-react && node ../vbuild/unit.mjs && node ../vbuild/unit.out.mjs
node scripts/parity.mjs                                # regenerates PARITY.md
cd .. && node vbuild/e2e.mjs                           # bundles the e2e specs
python3 -m http.server 4173 --directory vbuild/dist    # serve the build for e2e (run in its own shell)
cd tracker-react && BASE=http://localhost:4173/ node ../vbuild/e2e.out.mjs
# crawl and probe: /home/claude/.npm-global/bin/playwright test -c ci-sim/crawl.config.ts
#                  /home/claude/.npm-global/bin/playwright test -c ci-sim/probe4.config.ts
node ci-sim/compare.mjs                                # writes compare/report.txt
cd .. && node /opt/npm-tools/node_modules/typescript/bin/tsc -p verify/tsconfig.real.json --noEmit
```
