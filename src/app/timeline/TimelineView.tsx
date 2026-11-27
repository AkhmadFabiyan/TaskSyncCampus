"use client";
import Link from "next/link";
import { formatShort, milestones } from "@/lib/domain";
import { courseName, useStore } from "@/lib/store";
import { useToday } from "@/lib/useToday";

export function TimelineView() {
  const today = useToday();
  const courses = useStore((s) => s.courses);
  const assignments = useStore((s) => s.assignments);
  const active = assignments.filter((a) => a.progress < 100);
  const all = active
    .flatMap((a) => milestones(a).map((m) => ({ m, a })))
    .sort((x, y) => x.m.date.localeCompare(y.m.date) || x.a.deadline.localeCompare(y.a.deadline) || x.m.index - y.m.index);
  const done = all.filter((x) => x.m.done).length;

  return (
    <>
      <div className="page-h">
        <div><p>{all.length} milestone · {done} selesai</p><h1>Timeline</h1></div>
      </div>
      <p style={{ margin: "0 0 20px", color: "var(--t2)", maxWidth: "70ch" }}>
        Milestone dibuat otomatis dari tugas yang belum selesai, dan ikut tercentang saat kamu mengubah progres tugas.
      </p>
      {all.length ? (
        <section className="panel">
          <ol className="ms">
            {all.map(({ m, a }) => {
              const late = !m.done && m.date < today;
              return (
                <li key={`${a.id}-${m.index}`} className={m.done ? "done" : late ? "late" : undefined}>
                  <b style={m.done ? { textDecoration: "line-through", color: "var(--t2)" } : undefined}>{m.title}</b>
                  <span>{courseName(courses, a.course_id)} · {a.title}</span>
                  <br />
                  <span>
                    {m.done ? "Selesai · " : late ? "Terlambat · " : ""}Cek: {formatShort(m.date)} · Deadline: {formatShort(a.deadline)}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      ) : (
        <div className="empty panel">
          <p>Belum ada milestone. Milestone muncul setelah kamu menambah tugas yang belum selesai.</p>
          <Link className="btn btn-s" href="/tugas">Buka halaman Tugas</Link>
        </div>
      )}
    </>
  );
}
