// Domain rules from docs/01-business.md. Pure functions: "today" is always passed in.

export type Day = "MON" | "TUE" | "WED" | "THU" | "FRI" | "SAT" | "SUN";
export type AssignmentType = "DAILY" | "PROJECT" | "UTS" | "UAS";
export type Progress = 0 | 25 | 50 | 75 | 100;
export type DeadlineStatus = "DONE" | "LATE" | "TODAY" | "SOON" | "LATER";
export type ThemeMode = "system" | "light" | "dark";
export type StatusFilter = "active" | "late" | "today" | "soon" | "done" | "all";

export interface Course {
  id: string;
  name: string;
  lecturer: string;
  day: Day;
  time: string;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  note: string;
  type: AssignmentType;
  given_date: string;
  deadline: string;
  progress: Progress;
  created_at: string;
  updated_at: string;
}

export interface Settings {
  schema_version: number;
  semester_start_date: string;
  theme_mode: ThemeMode;
}

export const DAYS: { code: Day; label: string }[] = [
  { code: "MON", label: "Senin" },
  { code: "TUE", label: "Selasa" },
  { code: "WED", label: "Rabu" },
  { code: "THU", label: "Kamis" },
  { code: "FRI", label: "Jumat" },
  { code: "SAT", label: "Sabtu" },
  { code: "SUN", label: "Minggu" },
];
export const TYPES: { code: AssignmentType; label: string }[] = [
  { code: "DAILY", label: "Tugas Harian" },
  { code: "PROJECT", label: "Project" },
  { code: "UTS", label: "UTS" },
  { code: "UAS", label: "UAS" },
];
export const PROGRESS_VALUES: Progress[] = [0, 25, 50, 75, 100];
export const THEME_MODES: ThemeMode[] = ["system", "light", "dark"];
export const STATUS_FILTERS: { code: StatusFilter; label: string }[] = [
  { code: "active", label: "Aktif" },
  { code: "late", label: "Terlambat" },
  { code: "today", label: "Hari ini" },
  { code: "soon", label: "≤ 3 hari" },
  { code: "done", label: "Selesai" },
  { code: "all", label: "Semua" },
];
export const MAX_WEEK = 16;

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export const typeLabel = (t: AssignmentType) => TYPES.find((x) => x.code === t)?.label ?? t;
export const dayLabel = (d: Day) => DAYS.find((x) => x.code === d)?.label ?? d;

/* ---------- dates (YYYY-MM-DD, read as local calendar dates) ---------- */

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDate(s: unknown): s is string {
  if (typeof s !== "string") return false;
  const m = DATE_RE.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

// UTC arithmetic on calendar dates avoids DST shifts.
const toUTC = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUTC = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / 864e5);
export const addDays = (date: string, n: number) => fromUTC(toUTC(date) + n * 864e5);

export function localToday(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const weekday = (s: string) => new Date(toUTC(s)).getUTCDay();
export const formatShort = (s: string) => {
  const [, m, d] = s.split("-").map(Number);
  return `${HARI[weekday(s)]}, ${d} ${BULAN[m - 1].slice(0, 3)}`;
};
export const formatLong = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return `${HARI[weekday(s)]}, ${d} ${BULAN[m - 1]} ${y}`;
};
export const monthName = (m: number) => BULAN[m];
export const HARI_SINGKAT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

/* ---------- 01-business.md bagian 3: status deadline ---------- */

export function deadlineStatus(a: Pick<Assignment, "deadline" | "progress">, today: string): DeadlineStatus {
  if (a.progress === 100) return "DONE";
  const diff = daysBetween(today, a.deadline);
  if (diff < 0) return "LATE";
  if (diff === 0) return "TODAY";
  if (diff <= 3) return "SOON";
  return "LATER";
}

export function statusLabel(a: Pick<Assignment, "deadline" | "progress">, today: string): string {
  const s = deadlineStatus(a, today);
  const diff = daysBetween(today, a.deadline);
  if (s === "DONE") return "Selesai";
  if (s === "LATE") return `Terlambat ${-diff} hari`;
  if (s === "TODAY") return "Hari ini, 23.59";
  if (diff === 1) return "Besok";
  return `${diff} hari lagi`;
}

export function matchesFilter(status: DeadlineStatus, f: StatusFilter): boolean {
  switch (f) {
    case "all": return true;
    case "active": return status !== "DONE";
    case "late": return status === "LATE";
    case "today": return status === "TODAY";
    case "soon": return status === "SOON";
    case "done": return status === "DONE";
  }
}

/* ---------- bagian 4: minggu ke-X ---------- */

export function semesterWeek(start: string, today: string): number | null {
  if (!isValidDate(start)) return null;
  const diff = daysBetween(start, today);
  if (diff < 0) return null;
  return Math.min(Math.floor(diff / 7) + 1, MAX_WEEK);
}

/* ---------- bagian 5: milestone ---------- */

export interface Milestone {
  assignment_id: string;
  index: number;
  title: string;
  date: string;
  done: boolean;
}

export function milestoneCount(type: AssignmentType, span: number): number {
  if (type === "PROJECT") return Math.max(2, Math.min(span, 4));
  if (type === "UTS" || type === "UAS") return Math.max(3, Math.min(span, 5));
  return 1;
}

export function milestones(a: Assignment): Milestone[] {
  const span = Math.max(daysBetween(a.given_date, a.deadline), 1);
  const n = milestoneCount(a.type, span);
  const doneCount = Math.round((a.progress / 100) * n);
  return Array.from({ length: n }, (_, i) => {
    let title = "Cek progres";
    if (n === 1) title = "Kerjakan dan kumpulkan";
    else if (i === 0) title = "Riset dan outline";
    else if (i === n - 1) title = "Revisi dan kumpulkan";
    const date = addDays(a.given_date, Math.ceil((span / n) * (i + 1)));
    return {
      assignment_id: a.id,
      index: i,
      title,
      date: date > a.deadline ? a.deadline : date,
      done: i < doneCount,
    };
  });
}

/** Unfinished milestones of active assignments, earliest first. */
export function upcomingMilestones(list: Assignment[]): Milestone[] {
  return list
    .filter((a) => a.progress < 100)
    .flatMap(milestones)
    .filter((m) => !m.done)
    .sort((x, y) => x.date.localeCompare(y.date) || x.index - y.index);
}

/* ---------- bagian 6: ringkasan beranda ---------- */

export const byDeadline = (x: Assignment, y: Assignment) =>
  x.deadline.localeCompare(y.deadline) || x.title.localeCompare(y.title, "id");

export function summary(list: Assignment[], today: string) {
  const count = (s: DeadlineStatus) => list.filter((a) => deadlineStatus(a, today) === s).length;
  return { late: count("LATE"), today: count("TODAY"), soon: count("SOON") };
}

export function urgent(list: Assignment[], today: string): Assignment[] {
  return list
    .filter((a) => ["LATE", "TODAY", "SOON"].includes(deadlineStatus(a, today)))
    .sort(byDeadline);
}

/* ---------- validasi (database/*.md) ---------- */

export type Errors<K extends string> = Partial<Record<K, string>>;

export interface AssignmentInput {
  course_id: string;
  title: string;
  note: string;
  type: AssignmentType;
  given_date: string;
  deadline: string;
}

export function validateAssignment(i: AssignmentInput, courseIds: string[]): Errors<keyof AssignmentInput> {
  const e: Errors<keyof AssignmentInput> = {};
  if (!courseIds.includes(i.course_id)) e.course_id = "Pilih mata kuliah dulu.";
  const title = i.title.trim();
  if (!title) e.title = "Isi judul tugas dulu.";
  else if (title.length > 150) e.title = "Judul tugas maksimal 150 karakter.";
  if (i.note.length > 1000) e.note = "Catatan maksimal 1.000 karakter.";
  if (!TYPES.some((t) => t.code === i.type)) e.type = "Pilih jenis tugas.";
  if (!isValidDate(i.given_date)) e.given_date = "Isi tanggal tugas diberikan.";
  if (!isValidDate(i.deadline)) e.deadline = "Isi deadline tugas.";
  else if (isValidDate(i.given_date) && i.deadline < i.given_date)
    e.deadline = "Deadline tidak boleh sebelum tanggal tugas diberikan.";
  return e;
}

export interface CourseInput {
  name: string;
  lecturer: string;
  day: Day;
  time: string;
}

export const isValidTime = (t: unknown): t is string =>
  typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);

export function validateCourse(i: CourseInput): Errors<keyof CourseInput> {
  const e: Errors<keyof CourseInput> = {};
  const name = i.name.trim();
  if (!name) e.name = "Isi nama mata kuliah dulu.";
  else if (name.length > 100) e.name = "Nama mata kuliah maksimal 100 karakter.";
  if (i.lecturer.trim().length > 100) e.lecturer = "Nama dosen maksimal 100 karakter.";
  if (!DAYS.some((d) => d.code === i.day)) e.day = "Pilih hari kuliah.";
  if (!isValidTime(i.time)) e.time = "Isi jam mulai kuliah.";
  return e;
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;
