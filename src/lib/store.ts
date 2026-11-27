import { create } from "zustand";
import { persist, type PersistStorage, type StorageValue } from "zustand/middleware";
import type { Assignment, AssignmentInput, Course, CourseInput, Progress, ThemeMode } from "./domain";
import { localToday } from "./domain";
import { emptyData, parseData, sampleData, SCHEMA_VERSION, type AppData } from "./data";
import { useUi } from "./ui";

export const STORAGE_KEY = "tasksync-campus";

interface Actions {
  setSemesterStart: (date: string) => void;
  loadSample: () => void;
  addCourse: (i: CourseInput) => void;
  updateCourse: (id: string, i: CourseInput) => void;
  deleteCourse: (id: string) => void;
  addAssignment: (i: AssignmentInput) => void;
  updateAssignment: (id: string, i: AssignmentInput) => void;
  setProgress: (id: string, p: Progress) => void;
  deleteAssignment: (id: string) => void;
  setTheme: (m: ThemeMode) => void;
  resetAll: () => void;
  replaceAll: (d: AppData) => void;
}

export type Store = AppData & Actions;

const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

// Validates on load; never silently drops unreadable data (docs/04-database.md, Prinsip).
const storage: PersistStorage<AppData> = {
  getItem: (name) => {
    if (typeof window === "undefined") return null; // prerender at build time
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(name);
    } catch {
      useUi.getState().setStorageProblem("save-failed");
      return null;
    }
    if (raw === null) return null;
    try {
      const parsed = JSON.parse(raw) as StorageValue<unknown>;
      const r = parseData(parsed.state);
      if (r.ok) return { state: r.data, version: SCHEMA_VERSION };
    } catch {
      /* fall through */
    }
    try {
      localStorage.setItem(`${name}-rusak-${Date.now()}`, raw);
    } catch {
      /* keep going: the original key is left untouched until the next save */
    }
    useUi.getState().setStorageProblem("corrupt");
    return null;
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value));
      if (useUi.getState().storageProblem === "save-failed") useUi.getState().setStorageProblem(null);
    } catch {
      useUi.getState().setStorageProblem("save-failed");
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

const clean = (i: AssignmentInput) => ({ ...i, title: i.title.trim(), note: i.note.trim() });
const cleanCourse = (i: CourseInput) => ({ ...i, name: i.name.trim(), lecturer: i.lecturer.trim() });

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...emptyData(),
      setSemesterStart: (date) => set((s) => ({ settings: { ...s.settings, semester_start_date: date } })),
      loadSample: () => set(sampleData(localToday(), newId, now())),
      addCourse: (i) =>
        set((s) => ({ courses: [...s.courses, { ...cleanCourse(i), id: newId(), created_at: now(), updated_at: now() }] })),
      updateCourse: (id, i) =>
        set((s) => ({ courses: s.courses.map((c) => (c.id === id ? { ...c, ...cleanCourse(i), updated_at: now() } : c)) })),
      deleteCourse: (id) =>
        set((s) => ({
          courses: s.courses.filter((c) => c.id !== id),
          assignments: s.assignments.filter((a) => a.course_id !== id),
        })),
      addAssignment: (i) =>
        set((s) => ({
          assignments: [...s.assignments, { ...clean(i), id: newId(), progress: 0, created_at: now(), updated_at: now() }],
        })),
      updateAssignment: (id, i) =>
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, ...clean(i), updated_at: now() } : a)) })),
      setProgress: (id, progress) =>
        set((s) => ({ assignments: s.assignments.map((a) => (a.id === id ? { ...a, progress, updated_at: now() } : a)) })),
      deleteAssignment: (id) => set((s) => ({ assignments: s.assignments.filter((a) => a.id !== id) })),
      setTheme: (theme_mode) => set((s) => ({ settings: { ...s.settings, theme_mode } })),
      resetAll: () => set((s) => emptyData(s.settings.theme_mode)),
      replaceAll: (d) => set(d),
    }),
    {
      name: STORAGE_KEY,
      version: SCHEMA_VERSION,
      storage,
      partialize: (s): AppData => ({ courses: s.courses, assignments: s.assignments, settings: s.settings }),
    },
  ),
);

/** Backup file content (docs/04-database.md, Cadangan). */
export function exportData(s: AppData): string {
  return JSON.stringify({ courses: s.courses, assignments: s.assignments, settings: s.settings }, null, 2);
}

export const courseName = (courses: Course[], id: string) => courses.find((c) => c.id === id)?.name ?? "-";
export type { Assignment, Course };
