"use client";
import Link from "next/link";
import { useState } from "react";
import { DAYS, dayLabel, hasErrors, validateCourse, type CourseInput, type Errors } from "@/lib/domain";
import { useStore, type Course } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Dialog, FieldError } from "@/components/Dialog";
import { Icon } from "@/components/Icon";

const dayOrder = (c: Course) => DAYS.findIndex((d) => d.code === c.day);

export function CoursesView() {
  const courses = useStore((s) => s.courses);
  const assignments = useStore((s) => s.assignments);
  const remove = useStore((s) => s.deleteCourse);
  const toast = useUi((s) => s.showToast);
  const [form, setForm] = useState<{ open: boolean; edit: Course | null }>({ open: false, edit: null });
  const [delId, setDelId] = useState<string | null>(null);

  const sorted = [...courses].sort((a, b) => dayOrder(a) - dayOrder(b) || a.time.localeCompare(b.time));
  const del = courses.find((c) => c.id === delId);
  const delCount = del ? assignments.filter((a) => a.course_id === del.id).length : 0;

  return (
    <>
      <div className="page-h">
        <div><p>{courses.length} mata kuliah semester ini</p><h1>Mata kuliah</h1></div>
        <button type="button" className="btn btn-p" onClick={() => setForm({ open: true, edit: null })}>
          <Icon name="plus" />Mata kuliah
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="empty panel">
          <p>Belum ada mata kuliah. Tambahkan mata kuliah yang kamu ambil semester ini.</p>
          <button type="button" className="btn btn-p" onClick={() => setForm({ open: true, edit: null })}>Tambah mata kuliah</button>
        </div>
      ) : (
        <ul className="list">
          {sorted.map((c) => {
            const active = assignments.filter((a) => a.course_id === c.id && a.progress < 100).length;
            return (
              <li key={c.id} className="task course">
                <div className="row">
                  <p className="meta">{dayLabel(c.day)}, {c.time.replace(":", ".")}</p>
                  <div className="acts">
                    <button type="button" className="iconbtn" aria-label={`Ubah ${c.name}`} onClick={() => setForm({ open: true, edit: c })}><Icon name="edit" /></button>
                    <button type="button" className="iconbtn" aria-label={`Hapus ${c.name}`} onClick={() => setDelId(c.id)}><Icon name="trash" /></button>
                  </div>
                </div>
                <h3>{c.name}</h3>
                <div className="row">
                  <span>Dosen: {c.lecturer || "-"}</span>
                  <Link href={`/tugas?mk=${c.id}`}>{active} tugas aktif</Link>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <CourseDialog key={form.open ? form.edit?.id ?? "new" : "closed"} open={form.open} edit={form.edit}
        onClose={() => setForm({ open: false, edit: null })} />

      <ConfirmDialog open={!!del} title="Hapus mata kuliah ini?" confirmLabel="Hapus mata kuliah" onClose={() => setDelId(null)}
        onConfirm={() => { if (del) { remove(del.id); toast("Mata kuliah dihapus."); } setDelId(null); }}>
        <p><strong>{del?.name}</strong></p>
        <p style={{ color: "var(--t2)" }}>
          {delCount > 0 ? `${delCount} tugas di mata kuliah ini ikut terhapus. ` : ""}Ini tidak bisa dibatalkan.
        </p>
      </ConfirmDialog>
    </>
  );
}

function CourseDialog({ open, edit, onClose }: { open: boolean; edit: Course | null; onClose: () => void }) {
  const add = useStore((s) => s.addCourse);
  const update = useStore((s) => s.updateCourse);
  const toast = useUi((s) => s.showToast);
  const [f, setF] = useState<CourseInput>(() =>
    edit ? { name: edit.name, lecturer: edit.lecturer, day: edit.day, time: edit.time } : { name: "", lecturer: "", day: "MON", time: "" });
  const [err, setErr] = useState<Errors<keyof CourseInput>>({});
  const set = <K extends keyof CourseInput>(k: K, v: CourseInput[K]) => setF((p) => ({ ...p, [k]: v }));
  const inv = (k: keyof CourseInput) => ({ "aria-invalid": !!err[k], "aria-describedby": err[k] ? `ce-${k}` : undefined });

  const submit = () => {
    const e = validateCourse(f);
    setErr(e);
    if (hasErrors(e)) {
      const first = (["name", "lecturer", "day", "time"] as const).find((k) => e[k]);
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }
    if (edit) update(edit.id, f);
    else add(f);
    toast("Mata kuliah disimpan.");
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} title={edit ? "Ubah mata kuliah" : "Tambah mata kuliah"} sheet onSubmit={submit}
      footer={<><button type="button" className="btn btn-s" onClick={onClose}>Batal</button><button type="submit" className="btn btn-p">Simpan</button></>}>
      <div className="field">
        <label htmlFor="cf-name">Nama mata kuliah</label>
        <input id="cf-name" autoComplete="off" maxLength={100} value={f.name} onChange={(e) => set("name", e.target.value)} {...inv("name")} />
        <FieldError id="ce-name" text={err.name} />
      </div>
      <div className="field">
        <label htmlFor="cf-lecturer">Nama dosen (opsional)</label>
        <input id="cf-lecturer" autoComplete="off" maxLength={100} value={f.lecturer} onChange={(e) => set("lecturer", e.target.value)} {...inv("lecturer")} />
        <FieldError id="ce-lecturer" text={err.lecturer} />
      </div>
      <div className="two">
        <div className="field">
          <label htmlFor="cf-day">Hari</label>
          <select id="cf-day" value={f.day} onChange={(e) => set("day", e.target.value as CourseInput["day"])}>
            {DAYS.map((d) => <option key={d.code} value={d.code}>{d.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="cf-time">Jam mulai</label>
          <input id="cf-time" type="time" value={f.time} onChange={(e) => set("time", e.target.value)} {...inv("time")} />
          <FieldError id="ce-time" text={err.time} />
        </div>
      </div>
    </Dialog>
  );
}
