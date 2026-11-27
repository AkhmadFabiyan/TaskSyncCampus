"use client";
import { useState } from "react";
import { isValidDate } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { Dialog, FieldError } from "./Dialog";

/** First visit: semester start date, then sample data or empty (docs/workflow/mahasiswa.md bagian 1). */
export function WelcomeDialog({ open }: { open: boolean }) {
  const setStart = useStore((s) => s.setSemesterStart);
  const loadSample = useStore((s) => s.loadSample);
  const hasData = useStore((s) => s.courses.length > 0);
  const [date, setDate] = useState("");
  const [err, setErr] = useState("");

  const go = (sample: boolean) => {
    if (!isValidDate(date)) {
      setErr("Isi tanggal mulai semester dulu.");
      document.getElementById("w-date")?.focus();
      return;
    }
    if (sample && !hasData) loadSample();
    setStart(date);
  };

  return (
    <Dialog open={open} onClose={() => {}} closable={false} title="Selamat datang di TaskSync Campus"
      footer={
        <>
          {!hasData && <button type="button" className="btn btn-s" onClick={() => go(true)}>Pakai data contoh</button>}
          <button type="button" className="btn btn-p" onClick={() => go(false)}>{hasData ? "Simpan" : "Mulai kosong"}</button>
        </>
      }>
      <p>Isi tanggal hari pertama semestermu. Tanggal ini dipakai untuk menghitung minggu ke berapa sekarang.</p>
      <div className="field">
        <label htmlFor="w-date">Tanggal mulai semester</label>
        <input id="w-date" type="date" value={date} onChange={(e) => setDate(e.target.value)}
          aria-invalid={!!err} aria-describedby={err ? "w-err" : undefined} />
        <FieldError id="w-err" text={err} />
      </div>
      {!hasData && (
        <p className="hint" style={{ color: "var(--t2)" }}>
          Data contoh berisi 6 mata kuliah dan 17 tugas untuk mencoba aplikasi. Kamu bisa menghapusnya kapan saja di Pengaturan.
        </p>
      )}
      <p className="hint" style={{ color: "var(--t2)" }}>Semua data hanya tersimpan di browser ini, tanpa akun.</p>
    </Dialog>
  );
}
