"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { byDeadline, deadlineStatus, matchesFilter, STATUS_FILTERS, type StatusFilter } from "@/lib/domain";
import { courseName, useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { useToday } from "@/lib/useToday";
import { TaskCard } from "@/components/TaskCard";
import { ConfirmDialog } from "@/components/ConfirmDialog";

export function TasksView() {
  const today = useToday();
  const router = useRouter();
  const params = useSearchParams();
  const courses = useStore((s) => s.courses);
  const assignments = useStore((s) => s.assignments);
  const remove = useStore((s) => s.deleteAssignment);
  const openTask = useUi((s) => s.openTask);
  const toast = useUi((s) => s.showToast);
  const [delId, setDelId] = useState<string | null>(null);

  // Unknown query values fall back to defaults (docs/06-routing.md).
  const rawStatus = params.get("status");
  const status: StatusFilter = STATUS_FILTERS.some((f) => f.code === rawStatus) ? (rawStatus as StatusFilter) : "active";
  const rawMk = params.get("mk");
  const mk = rawMk && courses.some((c) => c.id === rawMk) ? rawMk : "";

  const setQuery = (next: { status?: StatusFilter; mk?: string }) => {
    const q = new URLSearchParams();
    const s = next.status ?? status;
    const m = next.mk ?? mk;
    if (s !== "active") q.set("status", s);
    if (m) q.set("mk", m);
    const qs = q.toString();
    router.replace(qs ? `/tugas?${qs}` : "/tugas", { scroll: false });
  };

  const rows = assignments
    .filter((a) => matchesFilter(deadlineStatus(a, today), status) && (!mk || a.course_id === mk))
    .sort(byDeadline);
  const del = assignments.find((a) => a.id === delId);

  return (
    <>
      <div className="page-h">
        <div>
          <p>{rows.length} tugas ditampilkan</p>
          <h1>Tugas</h1>
        </div>
      </div>

      <div className="filters">
        <div className="field" style={{ flex: "1 1 220px", maxWidth: 320 }}>
          <label htmlFor="fc">Mata kuliah</label>
          <select id="fc" value={mk} onChange={(e) => setQuery({ mk: e.target.value })}>
            <option value="">Semua mata kuliah</option>
            {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <fieldset className="field">
          <legend>Status</legend>
          <div className="chips">
            {STATUS_FILTERS.map((f) => (
              <button key={f.code} type="button" aria-pressed={status === f.code} onClick={() => setQuery({ status: f.code })}>
                {f.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {courses.length === 0 ? (
        <div className="empty panel">
          <p>Belum ada mata kuliah. Tambahkan dulu sebelum mencatat tugas.</p>
          <Link className="btn btn-p" href="/mata-kuliah">Tambah mata kuliah</Link>
        </div>
      ) : assignments.length === 0 ? (
        <div className="empty panel">
          <p>Belum ada tugas. Catat tugas pertamamu.</p>
          <button type="button" className="btn btn-p" onClick={() => openTask({ courseId: mk || null })}>Tambah tugas</button>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty panel">
          <p>Tidak ada tugas dengan filter ini.</p>
          <button type="button" className="btn btn-s" onClick={() => router.replace("/tugas", { scroll: false })}>Tampilkan semua tugas aktif</button>
        </div>
      ) : (
        <ul className="list">
          {rows.map((a) => (
            <TaskCard key={a.id} a={a} course={courseName(courses, a.course_id)} today={today}
              onEdit={() => openTask({ editId: a.id })} onDelete={() => setDelId(a.id)} />
          ))}
        </ul>
      )}

      <ConfirmDialog open={!!del} title="Hapus tugas ini?" confirmLabel="Hapus tugas" onClose={() => setDelId(null)}
        onConfirm={() => { if (del) { remove(del.id); toast("Tugas dihapus."); } setDelId(null); }}>
        <p><strong>{del?.title}</strong></p>
        <p style={{ color: "var(--t2)" }}>Tugas dan milestone-nya dihapus dari browser ini. Ini tidak bisa dibatalkan.</p>
      </ConfirmDialog>
    </>
  );
}
