// Stored document shape, its validation (shared by storage load and backup restore), and sample data.
import {
  addDays, isValidDate, isValidTime, DAYS, TYPES, PROGRESS_VALUES, THEME_MODES,
  type Assignment, type Course, type Settings,
} from "./domain";

export const SCHEMA_VERSION = 1;

export interface AppData {
  courses: Course[];
  assignments: Assignment[];
  settings: Settings;
}

export const emptyData = (theme: Settings["theme_mode"] = "system"): AppData => ({
  courses: [],
  assignments: [],
  settings: { schema_version: SCHEMA_VERSION, semester_start_date: "", theme_mode: theme },
});

type Result = { ok: true; data: AppData } | { ok: false; error: string };

const str = (v: unknown, max: number, required: boolean) =>
  typeof v === "string" && v.length <= max && (!required || v.trim().length > 0);
const isoish = (v: unknown) => typeof v === "string" && !Number.isNaN(Date.parse(v));

/** Validates untrusted input against docs/database/*.md. Only contract fields are kept. */
export function parseData(raw: unknown): Result {
  const fail = (error: string): Result => ({ ok: false, error });
  if (!raw || typeof raw !== "object") return fail("Isi file bukan data TaskSync Campus.");
  const r = raw as Record<string, unknown>;
  const s = r.settings as Record<string, unknown> | undefined;
  if (!s || typeof s !== "object") return fail("Bagian pengaturan tidak ditemukan.");
  if (typeof s.schema_version !== "number") return fail("Versi data tidak dikenali.");
  if (s.schema_version > SCHEMA_VERSION)
    return fail("File ini dibuat oleh versi aplikasi yang lebih baru. Perbarui halaman lalu coba lagi.");
  // shortcut: only schema 1 exists, so there is nothing to migrate yet; add migrations here when it changes.
  if (!Array.isArray(r.courses) || !Array.isArray(r.assignments)) return fail("Daftar mata kuliah atau tugas tidak ditemukan.");

  const courses: Course[] = [];
  for (const [i, c] of (r.courses as Record<string, unknown>[]).entries()) {
    if (!c || typeof c !== "object") return fail(`Mata kuliah ke-${i + 1} tidak valid.`);
    if (!str(c.id, 64, true) || !str(c.name, 100, true) || !str(c.lecturer ?? "", 100, false)
      || !DAYS.some((d) => d.code === c.day) || !isValidTime(c.time)
      || !isoish(c.created_at) || !isoish(c.updated_at))
      return fail(`Mata kuliah ke-${i + 1} tidak valid.`);
    courses.push({
      id: c.id as string, name: (c.name as string).trim(), lecturer: ((c.lecturer as string) ?? "").trim(),
      day: c.day as Course["day"], time: c.time as string,
      created_at: c.created_at as string, updated_at: c.updated_at as string,
    });
  }
  const ids = new Set(courses.map((c) => c.id));
  if (ids.size !== courses.length) return fail("Ada mata kuliah dengan ID ganda.");

  const assignments: Assignment[] = [];
  for (const [i, a] of (r.assignments as Record<string, unknown>[]).entries()) {
    const bad = () => fail(`Tugas ke-${i + 1} tidak valid.`);
    if (!a || typeof a !== "object") return bad();
    if (!str(a.id, 64, true) || !ids.has(a.course_id as string) || !str(a.title, 150, true)
      || !str(a.note ?? "", 1000, false) || !TYPES.some((t) => t.code === a.type)
      || !isValidDate(a.given_date) || !isValidDate(a.deadline) || (a.deadline as string) < (a.given_date as string)
      || !PROGRESS_VALUES.includes(a.progress as Assignment["progress"])
      || !isoish(a.created_at) || !isoish(a.updated_at))
      return bad();
    assignments.push({
      id: a.id as string, course_id: a.course_id as string, title: (a.title as string).trim(),
      note: (a.note as string) ?? "", type: a.type as Assignment["type"],
      given_date: a.given_date as string, deadline: a.deadline as string,
      progress: a.progress as Assignment["progress"],
      created_at: a.created_at as string, updated_at: a.updated_at as string,
    });
  }

  const start = s.semester_start_date ?? "";
  if (start !== "" && !isValidDate(start)) return fail("Tanggal mulai semester tidak valid.");
  const theme = THEME_MODES.includes(s.theme_mode as Settings["theme_mode"]) ? (s.theme_mode as Settings["theme_mode"]) : "system";
  return {
    ok: true,
    data: { courses, assignments, settings: { schema_version: SCHEMA_VERSION, semester_start_date: start as string, theme_mode: theme } },
  };
}

/* ---------- data contoh (DR-012): offsets relative to the day it is chosen ---------- */

const SAMPLE_COURSES: [string, Course["day"], string][] = [
  ["Bahasa Indonesia", "MON", "08:40"],
  ["Pancasila", "TUE", "08:40"],
  ["Landasan Filosofis Pendidikan", "WED", "08:40"],
  ["Pengembangan Media Visual", "WED", "12:00"],
  ["Desain dan Strategi Pembelajaran", "THU", "07:00"],
  ["Kajian Kurikulum", "THU", "12:00"],
];

// [course index, title, type, given offset, deadline offset, progress]
const SAMPLE_TASKS: [number, string, Assignment["type"], number, number, Assignment["progress"]][] = [
  [0, "Makalah Struktur Bahasa", "DAILY", -11, -6, 75],
  [1, "Refleksi Nilai Pancasila", "DAILY", -10, -4, 25],
  [5, "Review Kurikulum Lama", "DAILY", -16, -5, 100],
  [3, "Desain Poster", "PROJECT", -14, -3, 50],
  [4, "Analisis Metode Pembelajaran", "DAILY", -15, -2, 25],
  [0, "Ringkasan Artikel Ilmiah", "DAILY", 0, 0, 0],
  [1, "Kuis Daring", "DAILY", 0, 0, 25],
  [3, "Draf Storyboard", "DAILY", -1, 0, 0],
  [5, "Diskusi Kurikulum", "DAILY", -1, 1, 0],
  [4, "RPP Sederhana", "DAILY", -1, 2, 0],
  [2, "Analisis Tokoh", "DAILY", -1, 3, 0],
  [5, "Presentasi Kurikulum", "PROJECT", 0, 2, 50],
  [0, "Latihan EYD", "DAILY", 0, 1, 0],
  [3, "Desain Infografis", "PROJECT", 0, 6, 0],
  [1, "Makalah Ideologi", "DAILY", 0, 7, 0],
  [4, "Evaluasi Pembelajaran", "PROJECT", 0, 8, 0],
  [2, "Makalah Filsafat", "PROJECT", 0, 9, 0],
];

export function sampleData(today: string, newId: () => string, now: string): Pick<AppData, "courses" | "assignments"> {
  const courses: Course[] = SAMPLE_COURSES.map(([name, day, time]) => ({
    id: newId(), name, lecturer: "", day, time, created_at: now, updated_at: now,
  }));
  const assignments: Assignment[] = SAMPLE_TASKS.map(([ci, title, type, g, d, progress]) => ({
    id: newId(), course_id: courses[ci].id, title, note: "", type,
    given_date: addDays(today, g), deadline: addDays(today, d), progress, created_at: now, updated_at: now,
  }));
  return { courses, assignments };
}
