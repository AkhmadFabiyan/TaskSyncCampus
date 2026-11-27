"use client";
import { useRef, useState } from "react";
import { isValidDate, localToday, type ThemeMode } from "@/lib/domain";
import { parseData, type AppData } from "@/lib/data";
import { exportData, useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { FieldError } from "@/components/Dialog";
import { Icon } from "@/components/Icon";

const THEMES: [ThemeMode, string][] = [["system", "Ikuti perangkat"], ["light", "Terang"], ["dark", "Gelap"]];
const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

export function SettingsView() {
  const settings = useStore((s) => s.settings);
  const setStart = useStore((s) => s.setSemesterStart);
  const setTheme = useStore((s) => s.setTheme);
  const resetAll = useStore((s) => s.resetAll);
  const replaceAll = useStore((s) => s.replaceAll);
  const toast = useUi((s) => s.showToast);

  const [start, setStartInput] = useState(settings.semester_start_date);
  const [startErr, setStartErr] = useState("");
  const [restore, setRestore] = useState<AppData | null>(null);
  const [restoreErr, setRestoreErr] = useState("");
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const saveStart = () => {
    if (!isValidDate(start)) { setStartErr("Isi tanggal mulai semester dulu."); return; }
    setStartErr("");
    setStart(start);
    toast("Tanggal mulai semester disimpan.");
  };

  const download = () => {
    const s = useStore.getState();
    const blob = new Blob([exportData(s)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `tasksync-campus-${localToday()}.json` });
    a.click();
    URL.revokeObjectURL(url);
    toast("Cadangan diunduh.");
  };

  const pick = async (file: File | undefined) => {
    setRestoreErr("");
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) { setRestoreErr("File terlalu besar untuk file cadangan TaskSync Campus."); return; }
    let raw: unknown;
    try {
      raw = JSON.parse(await file.text());
    } catch {
      setRestoreErr("File ini bukan file cadangan TaskSync Campus (bukan JSON).");
      return;
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
    const r = parseData(raw);
    if (!r.ok) { setRestoreErr(`File tidak bisa dipulihkan: ${r.error}`); return; }
    setRestore(r.data);
  };

  return (
    <>
      <div className="page-h"><div><p>Semua pengaturan tersimpan di browser ini</p><h1>Pengaturan</h1></div></div>

      <div style={{ display: "grid", gap: 20, maxWidth: 640 }}>
        <section className="panel" aria-labelledby="h-sem">
          <div className="sec-h"><h2 id="h-sem">Semester</h2></div>
          <form noValidate onSubmit={(e) => { e.preventDefault(); saveStart(); }} style={{ display: "flex", gap: 12, alignItems: "flex-end", flexWrap: "wrap" }}>
            <div className="field" style={{ flex: "1 1 200px" }}>
              <label htmlFor="s-start">Tanggal mulai semester</label>
              <input id="s-start" type="date" value={start} onChange={(e) => setStartInput(e.target.value)}
                aria-invalid={!!startErr} aria-describedby={startErr ? "s-start-err" : "s-start-hint"} />
              <p className="hint" id="s-start-hint">Dipakai untuk menghitung minggu ke berapa sekarang.</p>
              <FieldError id="s-start-err" text={startErr} />
            </div>
            <button type="submit" className="btn btn-p">Simpan</button>
          </form>
        </section>

        <section className="panel" aria-labelledby="h-theme">
          <fieldset className="field">
            <legend><h2 id="h-theme" style={{ fontSize: "1.2rem", marginBottom: 12 }}>Tema</h2></legend>
            <div className="chips">
              {THEMES.map(([m, label]) => (
                <button key={m} type="button" aria-pressed={settings.theme_mode === m} onClick={() => setTheme(m)}>{label}</button>
              ))}
            </div>
          </fieldset>
        </section>

        <section className="panel" aria-labelledby="h-data">
          <div className="sec-h"><h2 id="h-data">Data</h2></div>
          <p style={{ margin: "0 0 16px", color: "var(--t2)" }}>
            Datamu hanya tersimpan di browser ini, tidak di server. Kalau data browser dibersihkan, datanya hilang. Unduh cadangan secara berkala, dan pakai file itu untuk pindah ke HP atau laptop lain.
          </p>
          <div className="row" style={{ justifyContent: "flex-start" }}>
            <button type="button" className="btn btn-s" onClick={download}><Icon name="download" />Unduh cadangan</button>
            <button type="button" className="btn btn-s" onClick={() => fileRef.current?.click()}><Icon name="upload" />Pulihkan dari cadangan</button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => pick(e.target.files?.[0])}
              aria-label="Pilih file cadangan" />
          </div>
          {restoreErr && <div className="field" style={{ marginTop: 12 }}><FieldError id="s-restore-err" text={restoreErr} /></div>}
        </section>

        <section className="panel" aria-labelledby="h-reset">
          <div className="sec-h"><h2 id="h-reset">Hapus semua data</h2></div>
          <p style={{ margin: "0 0 16px", color: "var(--t2)" }}>Menghapus semua mata kuliah, tugas, dan tanggal mulai semester dari browser ini.</p>
          <button type="button" className="btn btn-dl" onClick={() => { setConfirmText(""); setResetOpen(true); }}>Hapus semua data</button>
        </section>
      </div>

      <ConfirmDialog open={!!restore} title="Pulihkan dari cadangan?" confirmLabel="Ganti semua data"
        onClose={() => setRestore(null)}
        onConfirm={() => { if (restore) { replaceAll(restore); setStartInput(restore.settings.semester_start_date); toast("Data dipulihkan dari cadangan."); } setRestore(null); }}>
        <p>File berisi {restore?.courses.length ?? 0} mata kuliah dan {restore?.assignments.length ?? 0} tugas.</p>
        <p style={{ color: "var(--t2)" }}>Semua data di browser ini sekarang akan diganti dengan isi file. Ini tidak bisa dibatalkan.</p>
      </ConfirmDialog>

      <ConfirmDialog open={resetOpen} title="Hapus semua data?" confirmLabel="Hapus semua data"
        confirmDisabled={confirmText !== "HAPUS"} onClose={() => setResetOpen(false)}
        onConfirm={() => { resetAll(); setStartInput(""); setResetOpen(false); toast("Semua data dihapus."); }}>
        <p>Semua mata kuliah, tugas, dan tanggal mulai semester akan dihapus. Ini tidak bisa dibatalkan.</p>
        <div className="field">
          <label htmlFor="s-confirm">Ketik HAPUS untuk melanjutkan</label>
          <input id="s-confirm" autoComplete="off" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
        </div>
      </ConfirmDialog>
    </>
  );
}
