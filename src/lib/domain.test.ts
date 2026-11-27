import { describe, expect, it } from "vitest";
import {
  addDays, daysBetween, deadlineStatus, isValidDate, matchesFilter, milestoneCount, milestones,
  semesterWeek, statusLabel, summary, upcomingMilestones, urgent, validateAssignment, validateCourse,
  type Assignment,
} from "./domain";
import { parseData, sampleData, emptyData, SCHEMA_VERSION } from "./data";

const T = "2026-11-27";
const NOW = "2026-11-27T10:00:00.000Z";
const mk = (o: Partial<Assignment>): Assignment => ({
  id: "a", course_id: "c", title: "Tugas", note: "", type: "DAILY",
  given_date: "2026-11-20", deadline: T, progress: 0, created_at: NOW, updated_at: NOW, ...o,
});

describe("dates", () => {
  it("validates real calendar dates only", () => {
    expect(isValidDate("2026-02-28")).toBe(true);
    expect(isValidDate("2026-02-29")).toBe(false);
    expect(isValidDate("2026-2-1")).toBe(false);
  });
  it("counts days across month and DST-free", () => {
    expect(daysBetween("2026-11-27", "2026-12-01")).toBe(4);
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("deadline status (bagian 3)", () => {
  it.each([
    [-1, "LATE", "Terlambat 1 hari"],
    [0, "TODAY", "Hari ini, 23.59"],
    [1, "SOON", "Besok"],
    [3, "SOON", "3 hari lagi"],
    [4, "LATER", "4 hari lagi"],
  ] as const)("offset %i → %s", (off, status, label) => {
    const a = mk({ deadline: addDays(T, off) });
    expect(deadlineStatus(a, T)).toBe(status);
    expect(statusLabel(a, T)).toBe(label);
  });
  it("progress 100 is DONE even when late", () => {
    expect(deadlineStatus(mk({ deadline: "2026-01-01", progress: 100 }), T)).toBe("DONE");
  });
  it("filters", () => {
    expect(matchesFilter("LATE", "active")).toBe(true);
    expect(matchesFilter("DONE", "active")).toBe(false);
    expect(matchesFilter("DONE", "all")).toBe(true);
  });
});

describe("semester week (bagian 4)", () => {
  it("first day is week 1, not 0", () => expect(semesterWeek("2026-09-07", "2026-09-07")).toBe(1));
  it("day 7 is still week 1, day 8 week 2", () => {
    expect(semesterWeek("2026-09-07", "2026-09-13")).toBe(1);
    expect(semesterWeek("2026-09-07", "2026-09-14")).toBe(2);
  });
  it("caps at 16 and hides before start", () => {
    expect(semesterWeek("2026-01-01", T)).toBe(16);
    expect(semesterWeek("2026-12-01", T)).toBeNull();
    expect(semesterWeek("", T)).toBeNull();
  });
  it("matches the prototype (week 12)", () => expect(semesterWeek("2026-09-07", T)).toBe(12));
});

describe("milestones (bagian 5)", () => {
  it("counts per type", () => {
    expect(milestoneCount("DAILY", 10)).toBe(1);
    expect(milestoneCount("PROJECT", 1)).toBe(2);
    expect(milestoneCount("PROJECT", 10)).toBe(4);
    expect(milestoneCount("UTS", 1)).toBe(3);
    expect(milestoneCount("UAS", 10)).toBe(5);
  });
  it("same-day task uses a 1-day span", () => {
    const m = milestones(mk({ given_date: T, deadline: T }));
    expect(m).toHaveLength(1);
    expect(m[0].date).toBe(T); // never after the deadline
    expect(m[0].title).toBe("Kerjakan dan kumpulkan");
  });
  it("spreads dates and names first/middle/last", () => {
    const m = milestones(mk({ type: "UTS", given_date: "2026-11-01", deadline: "2026-11-10" }));
    expect(m.map((x) => x.date)).toEqual(["2026-11-03", "2026-11-05", "2026-11-07", "2026-11-09", "2026-11-10"]);
    expect(m.map((x) => x.title)).toEqual(["Riset dan outline", "Cek progres", "Cek progres", "Cek progres", "Revisi dan kumpulkan"]);
  });
  it("progress marks the first milestones done", () => {
    const m = milestones(mk({ type: "PROJECT", given_date: "2026-11-01", deadline: "2026-11-10", progress: 50 }));
    expect(m.map((x) => x.done)).toEqual([true, true, false, false]);
  });
  it("upcoming excludes finished tasks and done milestones", () => {
    const list = [mk({ id: "x", progress: 100 }), mk({ id: "y", type: "PROJECT", deadline: "2026-11-30", progress: 50 })];
    const up = upcomingMilestones(list);
    expect(up.every((m) => m.assignment_id === "y" && !m.done)).toBe(true);
  });
});

describe("summary and urgent (bagian 6)", () => {
  const list = [
    mk({ id: "1", deadline: "2026-11-25" }),
    mk({ id: "2", deadline: T }),
    mk({ id: "3", deadline: "2026-11-30" }),
    mk({ id: "4", deadline: "2026-12-10" }),
    mk({ id: "5", deadline: "2026-11-25", progress: 100 }),
  ];
  it("counts", () => expect(summary(list, T)).toEqual({ late: 1, today: 1, soon: 1 }));
  it("urgent is late/today/soon by deadline", () => expect(urgent(list, T).map((a) => a.id)).toEqual(["1", "2", "3"]));
});

describe("validation", () => {
  const ok = { course_id: "c", title: "Judul", note: "", type: "DAILY" as const, given_date: "2026-11-20", deadline: T };
  it("accepts a valid task", () => expect(validateAssignment(ok, ["c"])).toEqual({}));
  it("rejects blank title, unknown course, deadline before given", () => {
    const e = validateAssignment({ ...ok, title: "  ", course_id: "z", deadline: "2026-11-19" }, ["c"]);
    expect(Object.keys(e).sort()).toEqual(["course_id", "deadline", "title"]);
  });
  it("course needs name, day, time", () => {
    expect(validateCourse({ name: "", lecturer: "", day: "MON", time: "25:00" })).toHaveProperty("time");
    expect(validateCourse({ name: "PKN", lecturer: "", day: "MON", time: "08:00" })).toEqual({});
  });
});

describe("parseData (backup/storage)", () => {
  let n = 0;
  const id = () => `id-${++n}`;
  const good = () => ({ ...sampleData(T, id, NOW), settings: { schema_version: 1, semester_start_date: "2026-09-07", theme_mode: "dark" } });

  it("round-trips sample data", () => {
    const r = parseData(JSON.parse(JSON.stringify(good())));
    expect(r.ok && r.data.assignments.length).toBe(17);
    expect(r.ok && r.data.courses.length).toBe(6);
  });
  it("drops unknown fields", () => {
    const g = good() as Record<string, unknown>;
    (g.courses as Record<string, unknown>[])[0].evil = "<script>";
    const r = parseData(g);
    expect(r.ok && "evil" in r.data.courses[0]).toBe(false);
  });
  it("rejects newer schema, orphan task, bad progress", () => {
    expect(parseData({ ...good(), settings: { schema_version: SCHEMA_VERSION + 1 } }).ok).toBe(false);
    const orphan = good(); orphan.assignments[0].course_id = "nope";
    expect(parseData(orphan).ok).toBe(false);
    const bad = good() as unknown as { assignments: { progress: number }[] }; bad.assignments[0].progress = 33;
    expect(parseData(bad).ok).toBe(false);
    expect(parseData("x").ok).toBe(false);
  });
  it("accepts empty data", () => expect(parseData(emptyData()).ok).toBe(true));
  it("sample has every status relative to today", () => {
    const s = new Set(sampleData(T, id, NOW).assignments.map((a) => deadlineStatus(a, T)));
    expect([...s].sort()).toEqual(["DONE", "LATE", "LATER", "SOON", "TODAY"]);
  });
});
