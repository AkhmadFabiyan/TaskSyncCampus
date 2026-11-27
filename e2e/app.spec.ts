import { expect, test, type Page } from "@playwright/test";

const ROUTES = ["/", "/tugas", "/kalender", "/timeline", "/mata-kuliah", "/pengaturan"];

async function start(page: Page, sample = true) {
  const violations: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") violations.push(m.text()); });
  await page.goto("/");
  await page.getByLabel("Tanggal mulai semester").fill("2026-09-07");
  await page.getByRole("button", { name: sample ? "Pakai data contoh" : "Mulai kosong" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  return violations;
}

const addButton = (page: Page) => page.locator(".side .btn-p:visible, .fab:visible").first();

test("tugas utama 1: beranda menampilkan yang mendesak", async ({ page }) => {
  const errors = await start(page);
  await expect(page.getByRole("heading", { name: "Perlu dikerjakan" })).toBeVisible();
  await expect(page.locator(".stat").first()).toContainText("Terlambat");
  await expect(page.getByText(/Minggu ke-\d+ semester/)).toBeVisible();
  await expect(page.locator(".task").first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("tugas utama 2: tambah tugas dengan validasi", async ({ page }) => {
  await start(page);
  await addButton(page).click();
  const dlg = page.getByRole("dialog", { name: "Tambah tugas" });
  await dlg.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(dlg.getByText("Isi judul tugas dulu.")).toBeVisible();
  await expect(dlg.getByLabel("Judul tugas")).toBeFocused();

  await dlg.getByLabel("Judul tugas").fill("Esai <b>Uji</b> Otomatis");
  await dlg.getByLabel("Deadline").fill("2020-01-01");
  await dlg.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(dlg.getByText("Deadline tidak boleh sebelum tanggal tugas diberikan.")).toBeVisible();

  await dlg.getByLabel("Deadline").fill("2099-01-01");
  await dlg.getByRole("button", { name: "Simpan tugas" }).click();
  await expect(dlg).toBeHidden();
  await expect(page.getByRole("status")).toContainText("Tugas disimpan.");

  await page.goto("/tugas");
  await expect(page.getByRole("heading", { name: "Esai <b>Uji</b> Otomatis" })).toBeVisible(); // rendered as text
});

test("tugas utama 3: ubah progres sampai selesai", async ({ page }) => {
  await start(page);
  await page.goto("/tugas?status=late");
  const card = page.locator(".task").first();
  const title = (await card.locator("h3").textContent())!;
  await card.getByRole("button", { name: "100" }).click();
  await expect(page.getByRole("status")).toContainText("selesai.");
  await expect(page.locator(".task h3", { hasText: title })).toHaveCount(0);
  await page.getByRole("button", { name: "Selesai" }).click();
  await expect(page.locator(".task h3", { hasText: title })).toBeVisible();
  await page.reload();
  await expect(page.locator(".task h3", { hasText: title })).toBeVisible(); // persisted
});

test("hapus tugas dan mata kuliah dengan konfirmasi", async ({ page }) => {
  await start(page);
  await page.goto("/tugas?status=all");
  const before = await page.locator(".task").count();
  await page.locator(".task").first().getByRole("button", { name: /^Hapus/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Hapus tugas" }).click();
  await expect(page.locator(".task")).toHaveCount(before - 1);

  await page.goto("/mata-kuliah");
  await page.getByRole("button", { name: "Hapus Kajian Kurikulum" }).click();
  await expect(page.getByRole("dialog")).toContainText("ikut terhapus");
  await page.getByRole("dialog").getByRole("button", { name: "Hapus mata kuliah" }).click();
  await expect(page.getByRole("heading", { name: "Kajian Kurikulum" })).toHaveCount(0);
});

test("tambah mata kuliah, lalu tugas tanpa mata kuliah diarahkan", async ({ page }) => {
  await start(page, false);
  await addButton(page).click();
  await expect(page.getByRole("dialog")).toContainText("Tambahkan mata kuliah dulu");
  await page.getByRole("dialog").getByRole("link", { name: "Tambah mata kuliah" }).click();
  await expect(page).toHaveURL(/mata-kuliah/);
  await page.getByRole("button", { name: "Mata kuliah", exact: true }).click();
  const dlg = page.getByRole("dialog", { name: "Tambah mata kuliah" });
  await dlg.getByLabel("Nama mata kuliah").fill("Statistika");
  await dlg.getByLabel("Jam mulai").fill("09:30");
  await dlg.getByRole("button", { name: "Simpan" }).click();
  await expect(page.getByRole("heading", { name: "Statistika" })).toBeVisible();
});

test("cadangan: unduh lalu tolak file rusak", async ({ page }) => {
  await start(page);
  await page.goto("/pengaturan");
  const dl = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh cadangan" }).click();
  const file = await dl;
  expect(file.suggestedFilename()).toMatch(/^tasksync-campus-\d{4}-\d{2}-\d{2}\.json$/);

  await page.getByLabel("Pilih file cadangan").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"courses":1}') });
  await expect(page.getByText(/File tidak bisa dipulihkan/)).toBeVisible();

  const good = await file.createReadStream().then(async (s) => { const c: Buffer[] = []; for await (const b of s) c.push(b as Buffer); return Buffer.concat(c); });
  await page.getByLabel("Pilih file cadangan").setInputFiles({ name: "ok.json", mimeType: "application/json", buffer: good });
  await expect(page.getByRole("dialog")).toContainText("6 mata kuliah dan 17 tugas");
  await page.getByRole("dialog").getByRole("button", { name: "Ganti semua data" }).click();
  await expect(page.getByRole("status")).toContainText("dipulihkan");
});

test("semua halaman: tanpa error console dan tanpa scroll ke samping", async ({ page }) => {
  const errors = await start(page);
  for (const r of ROUTES) {
    await page.goto(r);
    await expect(page.locator("main h1")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontal overflow on ${r}`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("halaman selain beranda tidak diindeks", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
  await page.goto("/tugas");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
