import { create } from "zustand";

// Transient UI state (not persisted).
interface UiState {
  toast: { id: number; text: string } | null;
  taskDialog: { open: boolean; editId: string | null; courseId: string | null };
  storageProblem: "save-failed" | "corrupt" | null;
  showToast: (text: string) => void;
  openTask: (opts?: { editId?: string; courseId?: string | null }) => void;
  closeTask: () => void;
  setStorageProblem: (p: UiState["storageProblem"]) => void;
}

export const useUi = create<UiState>((set) => ({
  toast: null,
  taskDialog: { open: false, editId: null, courseId: null },
  storageProblem: null,
  showToast: (text) => {
    const id = Date.now();
    set({ toast: { id, text } });
    setTimeout(() => set((s) => (s.toast?.id === id ? { toast: null } : s)), 3000);
  },
  openTask: (o = {}) => set({ taskDialog: { open: true, editId: o.editId ?? null, courseId: o.courseId ?? null } }),
  closeTask: () => set((s) => ({ taskDialog: { ...s.taskDialog, open: false } })),
  setStorageProblem: (storageProblem) => set({ storageProblem }),
}));
