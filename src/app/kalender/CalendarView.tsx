"use client";
import { useState } from "react";
import { addDays, byDeadline, formatLong, HARI_SINGKAT, monthName } from "@/lib/domain";
import { courseName, useStore } from "@/lib/store";
import { useToday } from "@/lib/useToday";
import { Icon } from "@/components/Icon";
import { TaskCard } from "@/components/TaskCard";

const pad = (n: number) => String(n).padStart(2, "0");

/** Monday-first grid of 6 weeks covering the month. */
function monthGrid(year: number, month: number): string[] {
  const first = `${year}-${pad(month + 1)}-01`;
  const dow = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const start = addDays(first, -dow);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function CalendarView() {
  const today = useToday();
  const courses = useStore((s) => s.courses);
  const assignments = useStore((s) => s.assignments);
  const [ym, setYm] = useState(() => ({ y: +today.slice(0, 4), m: +today.slice(5, 7) - 1 }));
  const [selected, setSelected] = useState(today);

  const days = monthGrid(ym.y, ym.m);
  const shift = (d: number) => setYm(({ y, m }) => ({ y: y + Math.floor((m + d) / 12), m: (((m + d) % 12) + 12) % 12 }));
  const onDay = (d: string) => ({
    due: assignments.filter((a) => a.deadline === d).length,
    given: assignments.filter((a) => a.given_date === d).length,
  });
  const list = assignments.filter((a) => a.deadline === selected || a.given_date === selected).sort(byDeadline);
  const monthPrefix = `${ym.y}-${pad(ym.m + 1)}`;

  return (
    <>
      <div className="page-h">
        <div><p>Deadline dan tanggal tugas diberikan</p><h1>Kalender</h1></div>
      </div>
      <div className="split split-cal">
        <section className="panel" aria-labelledby="h-month">
          <div className="sec-h" style={{ alignItems: "center" }}>
            <h2 id="h-month" aria-live="polite" style={{ fontSize: "1.1rem", whiteSpace: "nowrap" }}>{monthName(ym.m)} {ym.y}</h2>
            <div style={{ display: "flex", gap: 4 }}>
              <button type="button" className="iconbtn" onClick={() => shift(-1)} aria-label="Bulan sebelumnya"><Icon name="left" /></button>
              <button type="button" className="btn btn-s" onClick={() => { setYm({ y: +today.slice(0, 4), m: +today.slice(5, 7) - 1 }); setSelected(today); }}>Hari ini</button>
              <button type="button" className="iconbtn" onClick={() => shift(1)} aria-label="Bulan berikutnya"><Icon name="right" /></button>
            </div>
          </div>
          <div className="cal" role="group" aria-label={`Tanggal ${monthName(ym.m)} ${ym.y}`}>
            {HARI_SINGKAT.map((h) => <div key={h} className="dow" aria-hidden="true">{h}</div>)}
            {days.map((d) => {
              const { due, given } = onDay(d);
              const parts = [formatLong(d), due ? `${due} deadline` : "", given ? `${given} tugas diberikan` : ""].filter(Boolean);
              return (
                <button key={d} type="button" aria-pressed={selected === d} aria-label={parts.join(", ")}
                  className={`${d.startsWith(monthPrefix) ? "" : "out "}${d === today ? "today" : ""}`}
                  onClick={() => setSelected(d)}>
                  {+d.slice(8)}
                  <span className="dots" aria-hidden="true">
                    {due > 0 && <i className="dot-due" />}
                    {given > 0 && <i className="dot-given" />}
                  </span>
                </button>
              );
            })}
          </div>
          <p style={{ display: "flex", gap: 16, flexWrap: "wrap", margin: "12px 0 0", fontSize: ".85rem", color: "var(--t2)" }}>
            <span><i className="dot-due" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", marginRight: 6 }} />Deadline</span>
            <span><i className="dot-given" style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", marginRight: 6 }} />Tugas diberikan</span>
          </p>
        </section>
        <section aria-labelledby="h-day">
          <div className="sec-h"><h2 id="h-day">{formatLong(selected)}</h2></div>
          {list.length ? (
            <ul className="list">
              {list.map((a) => <TaskCard key={a.id} a={a} course={courseName(courses, a.course_id)} today={today} />)}
            </ul>
          ) : (
            <p className="empty panel"><span>Tidak ada tugas yang diberikan atau ber-deadline di tanggal ini.</span></p>
          )}
        </section>
      </div>
    </>
  );
}
