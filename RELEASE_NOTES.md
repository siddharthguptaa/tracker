# Release notes

Newest first. Version numbers are YYYY.MM.DD.N: the release date, then the release number that day.

## 2026.12.09.1 — 2026-12-09

**Build**

- Fixed the TypeScript build error on to-do reminder notifications (`vibrate` is now typed), so the build passes again.

## 2026.12.08.2 — 2026-12-08

**Money**

- Expense cards use the dark style only in dark mode. In light mode they match the other cards.

**App**

- Version is now 2026.12.08.2.

## 2026.12.08.1 — 2026-12-08

**Money**

- Display options: 2 years and 3 years views, between 6 months and Yearly. The arrows move through these periods the same way as the others.

**App**

- Backup saves one file, tracker-backup-DATE.json, with Goals, To-dos, Vault and Money inside. On a phone that saved only the first of four files, everything is now in one file.
- Restore reads the new file and the older four-file backups.
- To-do reminders vibrate when they fire, and phone notifications for them vibrate too. Both follow the haptic feedback setting. Browsers allow vibration only after you have tapped the app in that visit, so a reminder that fires before your first tap stays silent.
- Version is now 2026.12.08.1.

## 2026.11.30.1 — 2026-11-30

**Money**

- Expense cards: swipe a card left to show Copy and Delete. Tap the card to hide them. Only one card is open at a time.
- Swiping a record all the way across no longer deletes or copies it. Use the buttons instead.
- The copy icon beside the amount is gone. The record editor has a copy button in its top bar.
- Category titles show in full. Notes wrap to two lines.
- Expense cards use the dark card style.
- Delete still shows an Undo message.
- The "Swipe on records" setting and the quick-action tip describe the new swipe.

**App**

- Version is now 2026.11.30.1 (it was react-1.0.0).
- Backup is one tap from Home or Settings. It saves four files: Goals, To-dos, Vault and Money. The separate backup sheet is removed.
- The Settings gear shows on the Money and Vault tabs, as it does on the others.
- Settings › Theme: "Automatic" and "Night comfort" wrap cleanly on phones up to 380 px wide.
- Taller tap targets (at least 44 px) on the Goals sub-tabs, Money's Plan sub-tab, Home to-do rows and the Back link.
- To-do "My order": the ▲▼ buttons are gone, as in classic. Focus the ⠿ handle and press ↑ or ↓ to move a row.
- Matched to classic: the CSV export message, the update-check messages and the Coming-up card cursor.
