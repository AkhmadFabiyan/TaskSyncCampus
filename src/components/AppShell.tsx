"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { isValidDate } from "@/lib/domain";
import { useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { ClientOnly } from "./ClientOnly";
import { Icon, type IconName } from "./Icon";
import { TaskDialog } from "./TaskDialog";
import { WelcomeDialog } from "./WelcomeDialog";

const NAV: [string, IconName, string][] = [
  ["/", "home", "Beranda"],
  ["/tugas", "list", "Tugas"],
  ["/kalender", "cal", "Kalender"],
  ["/timeline", "line", "Timeline"],
  ["/mata-kuliah", "book", "Mata kuliah"],
];

const MODE: Record<string, [IconName, string]> = {
  system: ["auto", "Tema: ikuti perangkat"],
  light: ["sun", "Tema: terang"],
  dark: ["moon", "Tema: gelap"],
};
const NEXT_MODE = { system: "light", light: "dark", dark: "system" } as const;

function NavLinks() {
  const path = usePathname();
  const norm = path !== "/" ? path.replace(/\/$/, "") : path;
  return NAV.map(([href, icon, label]) => (
    <Link key={href} href={href} aria-current={norm === href ? "page" : undefined}>
      <Icon name={icon} />
      <span>{label}</span>
    </Link>
  ));
}

function ThemeButton() {
  const mode = useStore((s) => s.settings.theme_mode);
  const setTheme = useStore((s) => s.setTheme);
  const toast = useUi((s) => s.showToast);
  const [icon, label] = MODE[mode];
  return (
    <button type="button" className="iconbtn" aria-label={`${label}. Ganti tema`}
      onClick={() => { const m = NEXT_MODE[mode]; setTheme(m); toast(MODE[m][1]); }}>
      <Icon name={icon} />
    </button>
  );
}

function ThemeSync() {
  const mode = useStore((s) => s.settings.theme_mode);
  useEffect(() => {
    // shortcut: applied after hydration, so a manual theme that differs from the device can flash once on load; fine without inline scripts (CSP).
    if (mode === "system") delete document.documentElement.dataset.mode;
    else document.documentElement.dataset.mode = mode;
  }, [mode]);
  return null;
}

function AddButton({ className }: { className: string }) {
  const open = useUi((s) => s.openTask);
  return (
    <button type="button" className={className} onClick={() => open({ courseId: new URLSearchParams(location.search).get("mk") })}>
      <Icon name="plus" />Tugas
    </button>
  );
}

function Toast() {
  const toast = useUi((s) => s.toast);
  return (
    <div className="toast" role="status" aria-live="polite" hidden={!toast}>
      {toast && (<span key={toast.id} style={{ display: "contents" }}><Icon name="check" />{toast.text}</span>)}
    </div>
  );
}

function StorageAlert() {
  const p = useUi((s) => s.storageProblem);
  if (!p) return null;
  return (
    <div className="alert" role="alert">
      <Icon name="alert" />
      <p>
        {p === "corrupt"
          ? "Data lama di browser ini tidak bisa dibaca, jadi aplikasi mulai kosong. Salinan aslinya tetap disimpan di browser. Kalau punya file cadangan, pulihkan dari halaman Pengaturan."
          : "Perubahan tidak bisa disimpan di browser ini (penyimpanan penuh atau diblokir, misalnya di mode privat). Unduh cadangan dari halaman Pengaturan supaya datamu tidak hilang."}
      </p>
    </div>
  );
}

function Ready({ children }: { children: React.ReactNode }) {
  const start = useStore((s) => s.settings.semester_start_date);
  return (
    <>
      <ThemeSync />
      <StorageAlert />
      {children}
      <TaskDialog />
      <WelcomeDialog open={!isValidDate(start)} />
      <Toast />
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const brand = (
    <Link className="brand" href="/">
      <Image src="/icon-192.png" alt="" width={32} height={32} priority unoptimized />
      TaskSync Campus
    </Link>
  );
  const tools = (
    <>
      <ClientOnly fallback={<span className="iconbtn" aria-hidden="true" />}><ThemeButton /></ClientOnly>
      <Link className="iconbtn" href="/pengaturan" aria-label="Pengaturan"><Icon name="gear" /></Link>
    </>
  );
  return (
    <div className="app">
      <aside className="side">
        {brand}
        <ClientOnly fallback={<span className="btn btn-p" aria-hidden="true"><Icon name="plus" />Tugas</span>}>
          <AddButton className="btn btn-p" />
        </ClientOnly>
        <nav aria-label="Menu utama"><NavLinks /></nav>
        <div className="foot">{tools}</div>
      </aside>
      <header className="topbar">{brand}{tools}</header>
      <main className="main" id="main">
        <ClientOnly fallback={<p className="empty">Memuat data dari browser…</p>}>
          <Ready>{children}</Ready>
        </ClientOnly>
      </main>
      <nav className="tabs" aria-label="Menu utama"><NavLinks /></nav>
      <ClientOnly><AddButton className="btn btn-p fab" /></ClientOnly>
    </div>
  );
}
