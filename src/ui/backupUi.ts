import { getState } from "../domain/ctx";
import { DAY, todayStr } from "../domain/clock";
import { commit } from "../storage/store";
import { buildBackups, parseBackups, describeBackups, applyRestore, undoRestore, BK_APP, type FileStore } from "../domain/backup";
import { toast } from "./uiStore";
import { play } from "./fx";
import { onBuild } from "./build";
import { tallyBooks, tallyRaw, moneyChanged } from "../storage/moneyStore";
import { tallyApi } from "./tally";

export const bkAgo = () => { const t = getState().settings.lastBackup; if (!t) return "never"; const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? "today" : d === 1 ? "yesterday" : d + " days ago"; };

function stampMoney() {
  try {
    const a = tallyApi(); if (a && a.markBackup) { a.markBackup(); return; }
    tallyBooks().list.forEach((b: any) => { const raw = tallyRaw(b.key); if (!raw) return; const d = JSON.parse(raw); d.meta = d.meta || {}; d.meta.lastBackup = new Date().toISOString(); localStorage.setItem(b.key, JSON.stringify(d)); });
  } catch { /* best effort */ }
}
export function markBackedUp() { getState().settings.lastBackup = Date.now(); commit(); stampMoney(); }

function download(name: string, text: string) {
  const a = document.createElement("a"), u = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
}
/** One file with every backup inside it, so a phone that saves only the first of several downloads still keeps everything. */
export function bundleBackups(out: { text: string }[], build: string, now = new Date()): string {
  return JSON.stringify({ app: BK_APP, bundle: 1, created: now.toISOString(), build, files: out.map((o) => o.text) });
}
/** Unwraps bundle files into the individual backups. Any other text is passed through unchanged. */
export function expandBackupBundles(texts: string[]): string[] {
  const res: string[] = [];
  for (const t of texts) {
    let o: any = null;
    try { o = JSON.parse(t); } catch { /* not JSON, keep as is */ }
    if (o && o.app === BK_APP && o.bundle && Array.isArray(o.files)) res.push(...o.files.filter((x: unknown) => typeof x === "string"));
    else res.push(t);
  }
  return res;
}

let busy = false;
export async function backupNow(share = false, files?: FileStore) {
  if (busy) return; busy = true; toast("Preparing backup…");
  try {
    const out = await buildBackups(onBuild(), files);
    const name = `tracker-backup-${todayStr()}.json`, text = bundleBackups(out, onBuild());
    const nav: any = navigator;
    if (share && nav.canShare && nav.share) {
      const f = new File([text], name, { type: "application/json" });
      if (nav.canShare({ files: [f] })) { try { await nav.share({ files: [f], title: "Tracker backup" }); markBackedUp(); play("ok"); toast("Backup shared"); busy = false; return; } catch (e: any) { if (e && e.name === "AbortError") { busy = false; return; } } }
    }
    download(name, text);
    markBackedUp(); toast("Backup saved to your Downloads");
  } catch { toast("Backup failed — try again"); }
  busy = false;
}

/** Returns after the user confirms (or cancels) the restore. */
export async function restoreFiles(list: File[], confirm: (msg: string) => boolean | Promise<boolean>, files?: FileStore) {
  const texts: string[] = []; for (const f of list) { try { texts.push(await f.text()); } catch { /* unreadable */ } }
  const mods = parseBackups(expandBackupBundles(texts)), found = Object.keys(mods);
  if (!found.length) { toast("These files aren't Tracker backups"); return; }
  if (!(await confirm("Restore " + describeBackups(mods) + "? This replaces the current " + found.join(", ") + " data on this device. Undo stays available for a few seconds."))) return;
  const u = await applyRestore(mods, files);
  if (found.includes("money")) moneyChanged();
  play("ok");
  toast("Restored " + found.join(", "), { label: "Undo", fn: () => { try { undoRestore(u); moneyChanged(); toast("Restored the previous data"); } catch { toast("Couldn’t undo"); } } });
}
