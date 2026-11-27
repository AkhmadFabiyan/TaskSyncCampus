"use client";
import Link from "next/link";
import { useState } from "react";
import { hasErrors, localToday, TYPES, validateAssignment, type AssignmentInput, type Errors } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { Dialog, FieldError } from "./Dialog";

type Err = Errors<keyof AssignmentInput>;
const FIELD_ORDER: (keyof AssignmentInput)[] = ["course_id", "title", "deadline", "type", "given_date", "note"];

/** Add/edit task dialog, opened from anywhere via useUi().openTask (docs/ui/tugas.md). */
export function TaskDialog() {
  const { open, editId, courseId } = useUi((s) => s.taskDialog);
  const close = useUi((s) => s.closeTask);
  const courses = useStore((s) => s.courses);
  // Remount the form each time the dialog opens so it starts from fresh values.
  const key = open ? `${editId ?? "new"}-${courseId ?? ""}` : "closed";
  return (
    <Dialog open={open} onClose={close} title={editId ? "Ubah tugas" : "Tambah tugas"} sheet
      footer={null}>
      {open && (courses.length === 0 ? <NoCourse onClose={close} /> : <TaskForm key={key} editId={editId} courseId={courseId} onClose={close} />)}
    </Dialog>
  );
}

function NoCourse({ onClose }: { onClose: () => void }) {
  return (
    <>
      <p>Tambahkan mata kuliah dulu. Setiap tugas harus milik satu mata kuliah.</p>
      <div className="dlg-f" style={{ padding: 0 }}>
        <button type="button" className="btn btn-s" onClick={onClose}>Batal</button>
        <Link href="/mata-kuliah" className="btn btn-p" onClick={onClose}>Tambah mata kuliah</Link>
      </div>
    </>
  );
}

function TaskForm({ editId, courseId, onClose }: { editId: string | null; courseId: string | null; onClose: () => void }) {
  const courses = useStore((s) => s.courses);
  const existing = useStore((s) => (editId ? s.assignments.find((a) => a.id === editId) : undefined));
  const add = useStore((s) => s.addAssignment);
  const update = useStore((s) => s.updateAssignment);
  const toast = useUi((s) => s.showToast);
  const today = localToday();

  const [f, setF] = useState<AssignmentInput>(() =>
    existing
      ? { course_id: existing.course_id, title: existing.title, note: existing.note, type: existing.type, given_date: existing.given_date, deadline: existing.deadline }
      : { course_id: courseId && courses.some((c) => c.id === courseId) ? courseId : courses[0].id, title: "", note: "", type: "DAILY", given_date: today, deadline: "" },
  );
  const [err, setErr] = useState<Err>({});
  const moreOpen = !!existing && (existing.given_date !== existing.created_at.slice(0, 10) || existing.note !== "");
  const set = <K extends keyof AssignmentInput>(k: K, v: AssignmentInput[K]) => setF((p) => ({ ...p, [k]: v }));

  const submit = () => {
    const e = validateAssignment(f, courses.map((c) => c.id));
    setErr(e);
    if (hasErrors(e)) {
      const first = FIELD_ORDER.find((k) => e[k]);
      if (first === "given_date" || first === "note") (document.getElementById("f-more") as HTMLDetailsElement | null)?.setAttribute("open", "");
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    if (existing) update(existing.id, f);
    else add(f);
    toast("Tugas disimpan.");
    onClose();
  };

  const inv = (k: keyof AssignmentInput) => ({ "aria-invalid": !!err[k], "aria-describedby": err[k] ? `e-${k}` : undefined });

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); submit(); }} style={{ display: "contents" }}>
      <div className="field">
        <label htmlFor="f-course_id">Mata kuliah</label>
        <select id="f-course_id" value={f.course_id} onChange={(e) => set("course_id", e.target.value)} {...inv("course_id")}>
          {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <FieldError id="e-course_id" text={err.course_id} />
      </div>
      <div className="field">
        <label htmlFor="f-title">Judul tugas</label>
        <input id="f-title" autoComplete="off" maxLength={150} placeholder="Contoh: Makalah Struktur Bahasa"
          value={f.title} onChange={(e) => set("title", e.target.value)} {...inv("title")} />
        <FieldError id="e-title" text={err.title} />
      </div>
      <div className="two">
        <div className="field">
          <label htmlFor="f-deadline">Deadline</label>
          <input id="f-deadline" type="date" value={f.deadline} onChange={(e) => set("deadline", e.target.value)} {...inv("deadline")} />
        </div>
        <div className="field">
          <label htmlFor="f-type">Jenis</label>
          <select id="f-type" value={f.type} onChange={(e) => set("type", e.target.value as AssignmentInput["type"])}>
            {TYPES.map((t) => <option key={t.code} value={t.code}>{t.label}</option>)}
          </select>
        </div>
      </div>
      {err.deadline && <div className="field"><FieldError id="e-deadline" text={err.deadline} /></div>}
      <details id="f-more" open={moreOpen || undefined}>
        <summary>Opsi lain</summary>
        <div className="dlg-b" style={{ padding: 0 }}>
          <div className="field">
            <label htmlFor="f-given_date">Tanggal diberikan</label>
            <input id="f-given_date" type="date" value={f.given_date} onChange={(e) => set("given_date", e.target.value)} {...inv("given_date")} />
            <FieldError id="e-given_date" text={err.given_date} />
          </div>
          <div className="field">
            <label htmlFor="f-note">Catatan (opsional)</label>
            <textarea id="f-note" maxLength={1000} value={f.note} onChange={(e) => set("note", e.target.value)} {...inv("note")} />
            <FieldError id="e-note" text={err.note} />
          </div>
        </div>
      </details>
      <div className="dlg-f" style={{ padding: 0 }}>
        <button type="button" className="btn btn-s" onClick={onClose}>Batal</button>
        <button type="submit" className="btn btn-p">Simpan tugas</button>
      </div>
    </form>
  );
}
