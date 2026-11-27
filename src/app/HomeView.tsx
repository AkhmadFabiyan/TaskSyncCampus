"use client";
import Link from "next/link";
import { formatLong, formatShort, semesterWeek, summary, upcomingMilestones, urgent } from "@/lib/domain";
import { courseName, useStore } from "@/lib/store";
import { useToday } from "@/lib/useToday";
import { TaskCard } from "@/components/TaskCard";

export function HomeView() {
  const today = useToday();
  const courses = useStore((s) => s.courses);
  const assignments = useStore((s) => s.assignments);
  const start = useStore((s) => s.settings.semester_start_date);
  const week = semesterWeek(start, today);
  const sum = summary(assignments, today);
  const list = urgent(assignments, today);
  const ms = upcomingMilestones(assignments).slice(0, 3);

  const stats: [string, number, string, string][] = [
    ["Terlambat", sum.late, "var(--dg)", "/tugas?status=late"],
    ["Deadline hari ini", sum.today, "var(--ur)", "/tugas?status=today"],
    ["Zona siaga (≤ 3 hari)", sum.soon, "var(--wn)", "/tugas?status=soon"],
    ["Mata kuliah aktif", courses.length, "var(--pr)", "/mata-kuliah"],
  ];

  return (
    <>
      <div className="page-h">
        <div>
          <p>{formatLong(today)}</p>
          <h1>Perlu dikerjakan</h1>
        </div>
        {week && <span className="weekchip cut-sm">Minggu ke-{week} semester</span>}
      </div>

      <div className="stats">
        {stats.map(([label, n, color, href]) => (
          <Link key={label} className="stat" href={href} style={{ "--c": n ? color : "var(--bd)" } as React.CSSProperties}>
            <b>{n}</b>
            <span>{label}</span>
          </Link>
        ))}
      </div>

      {courses.length === 0 ? (
        <div className="empty panel">
          <p>Belum ada mata kuliah. Tambahkan mata kuliah semester ini dulu, lalu catat tugas-tugasnya.</p>
          <Link className="btn btn-p" href="/mata-kuliah">Tambah mata kuliah</Link>
        </div>
      ) : (
        <div className="split">
          <section aria-labelledby="h-urgent">
            <div className="sec-h">
              <h2 id="h-urgent">Paling mendesak</h2>
              <Link href="/tugas">Semua tugas</Link>
            </div>
            {list.length ? (
              <ul className="list">
                {list.map((a) => <TaskCard key={a.id} a={a} course={courseName(courses, a.course_id)} today={today} />)}
              </ul>
            ) : (
              <p className="empty panel">
                <span>Tidak ada tugas mendesak. Santai sebentar, atau cicil tugas berikutnya di halaman <Link href="/tugas">Tugas</Link>.</span>
              </p>
            )}
          </section>
          <section className="panel" aria-labelledby="h-ms">
            <div className="sec-h">
              <h2 id="h-ms">Milestone berikutnya</h2>
              <Link href="/timeline">Timeline</Link>
            </div>
            {ms.length ? (
              <ol className="ms">
                {ms.map((m) => {
                  const a = assignments.find((x) => x.id === m.assignment_id)!;
                  const late = m.date < today;
                  return (
                    <li key={`${m.assignment_id}-${m.index}`} className={late ? "late" : undefined}>
                      <b>{m.title}</b>
                      <span>{courseName(courses, a.course_id)} · {a.title}</span>
                      <br />
                      <span>{late ? "Terlambat · " : ""}{formatShort(m.date)}</span>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p style={{ margin: 0, color: "var(--t2)" }}>Belum ada milestone.</p>
            )}
          </section>
        </div>
      )}
    </>
  );
}
