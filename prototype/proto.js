// Prototype TaskSync Campus. Bukan kode produksi: kerangka, data contoh, dan interaksi cukup untuk diklik.
const TODAY = new Date(2026, 10, 27); // shortcut: tanggal dikunci supaya status contoh selalu sama, aplikasi asli pakai hari ini
const SEMESTER_START = new Date(2026, 8, 7);

const COURSES = ['Bahasa Indonesia', 'Pancasila', 'Landasan Filosofis Pendidikan', 'Pengembangan Media Visual', 'Desain dan Strategi Pembelajaran', 'Kajian Kurikulum'];
const TASKS = [
  { id: 1, c: 4, t: 'Analisis Metode Pembelajaran', type: 'Tugas Harian', dl: '2026-11-25', p: 25 },
  { id: 2, c: 1, t: 'Kuis Daring Pancasila', type: 'Tugas Harian', dl: '2026-11-27', p: 25 },
  { id: 3, c: 0, t: 'Ringkasan Artikel Ilmiah', type: 'Tugas Harian', dl: '2026-11-27', p: 0 },
  { id: 4, c: 0, t: 'Latihan EYD Bab 3', type: 'Tugas Harian', dl: '2026-11-28', p: 0 },
  { id: 5, c: 5, t: 'Presentasi Analisis Kurikulum Merdeka', type: 'Project', dl: '2026-11-30', p: 50 },
  { id: 6, c: 3, t: 'Desain Infografis Materi Ajar', type: 'Project', dl: '2026-12-04', p: 0 },
  { id: 7, c: 1, t: 'Makalah Pancasila sebagai Ideologi', type: 'Tugas Harian', dl: '2026-12-05', p: 0 },
  { id: 8, c: 2, t: 'Makalah Filsafat Pendidikan', type: 'Project', dl: '2026-12-07', p: 0 },
  { id: 9, c: 5, t: 'UAS Kajian Kurikulum', type: 'UAS', dl: '2026-12-14', p: 0 },
  { id: 10, c: 5, t: 'Review Kurikulum 2013', type: 'Tugas Harian', dl: '2026-11-20', p: 100 },
];
const MILESTONES = [
  { t: 'Revisi & kumpul', task: 1, d: '2026-11-25', late: true },
  { t: 'Draf slide presentasi', task: 5, d: '2026-11-28' },
  { t: 'Riset & outline', task: 6, d: '2026-11-30' },
];

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const parse = s => { const [y, m, d] = s.split('-'); return new Date(y, m - 1, d); };
const days = s => Math.round((parse(s) - TODAY) / 864e5);
const fmt = s => { const d = parse(s); return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()].slice(0, 3)}`; };
const week = Math.ceil((TODAY - SEMESTER_START) / 864e5 / 7);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const icon = (n, cls = 'i') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

function status(task) {
  if (task.p === 100) return { key: 'done', cls: 'b-ok', ic: 'check', label: 'Selesai' };
  const n = days(task.dl);
  if (n < 0) return { key: 'late', cls: 'b-dg', ic: 'alert', label: `Terlambat ${-n} hari` };
  if (n === 0) return { key: 'today', cls: 'b-ur', ic: 'clock', label: 'Hari ini, 23.59' };
  if (n === 1) return { key: 'soon', cls: 'b-wn', ic: 'clock', label: 'Besok' };
  if (n <= 3) return { key: 'soon', cls: 'b-wn', ic: 'clock', label: `${n} hari lagi` };
  return { key: 'later', cls: 'b-pr', ic: 'cal', label: `${n} hari lagi` };
}

function taskCard(task, { actions = false } = {}) {
  const s = status(task);
  task = { ...task, t: esc(task.t) };
  const seg = [0, 25, 50, 75, 100].map(v => `<button type="button" aria-pressed="${v === task.p}" data-v="${v}">${v}</button>`).join('');
  return `<li class="task ${s.key === 'late' ? 'late' : ''} ${s.key === 'done' ? 'done' : ''}" data-id="${task.id}" data-status="${s.key}" data-course="${task.c}">
    <div class="row"><p class="meta">${COURSES[task.c]} · ${task.type}</p>
      ${actions ? `<div class="acts"><button class="iconbtn" type="button" data-edit aria-label="Ubah ${task.t}">${icon('edit')}</button><button class="iconbtn" type="button" data-del aria-label="Hapus ${task.t}">${icon('trash')}</button></div>` : ''}</div>
    <h3>${task.t}</h3>
    <div class="row"><span>Deadline: ${fmt(task.dl)}</span><span class="badge ${s.cls}">${icon(s.ic)}${s.label}</span></div>
    <p class="seg-l" id="pl-${task.id}">Progres (%)</p>
    <div class="seg" role="group" aria-labelledby="pl-${task.id}">${seg}</div>
  </li>`;
}

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
 <symbol id="i-plus" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></symbol>
 <symbol id="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></symbol>
 <symbol id="i-cal" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></symbol>
 <symbol id="i-clock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol>
 <symbol id="i-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.01"/></symbol>
 <symbol id="i-book" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6c3-1.5 6-1.5 9 1 3-2.5 6-2.5 9-1v13c-3-1.5-6-1.5-9 1-3-2.5-6-2.5-9-1z"/><path d="M12 7v13"/></symbol>
 <symbol id="i-list" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></symbol>
 <symbol id="i-home" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></symbol>
 <symbol id="i-line" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><path d="M6 8v8M11 6h9M11 18h9"/></symbol>
 <symbol id="i-gear" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></symbol>
 <symbol id="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
 <symbol id="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></symbol>
 <symbol id="i-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></symbol>
 <symbol id="i-x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></symbol>
 <symbol id="i-edit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z"/></symbol>
 <symbol id="i-trash" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></symbol>
</svg>`;

const NAV = [
  ['index.html', 'home', 'Beranda'], ['tugas.html', 'list', 'Tugas'], ['#kalender', 'cal', 'Kalender'],
  ['#timeline', 'line', 'Timeline'], ['#mata-kuliah', 'book', 'Mata kuliah'],
];
const MODES = { system: ['auto', 'Tema: ikuti perangkat'], light: ['sun', 'Tema: terang'], dark: ['moon', 'Tema: gelap'] };

function shell(page) {
  const links = NAV.map(([href, ic, label]) => `<a href="${href}" ${href === page ? 'aria-current="page"' : ''} ${href.startsWith('#') ? `data-soon="${label}"` : ''}>${icon(ic)}<span>${label}</span></a>`).join('');
  const logo = `<a class="brand" href="index.html"><img src="logo.png" alt="" width="32" height="32">TaskSync Campus</a>`;
  const modeBtn = `<button class="iconbtn" type="button" data-mode-btn></button>`;
  const setBtn = `<a class="iconbtn" href="#pengaturan" data-soon="Pengaturan" aria-label="Pengaturan">${icon('gear')}</a>`;
  document.body.insertAdjacentHTML('afterbegin', SPRITE);
  const app = document.querySelector('.app');
  app.insertAdjacentHTML('afterbegin', `
    <aside class="side">${logo}
      <button class="btn btn-p" type="button" data-add>${icon('plus')}Tugas</button>
      <nav aria-label="Menu utama">${links}</nav>
      <div class="foot">${modeBtn}${setBtn}</div></aside>
    <header class="topbar">${logo}${modeBtn}${setBtn}</header>`);
  app.insertAdjacentHTML('beforeend', `
    <nav class="tabs" aria-label="Menu utama">${links}</nav>
    <button class="btn btn-p fab" type="button" data-add>${icon('plus')}Tugas</button>
    <div class="toast" role="status" hidden></div>
    <dialog class="sheet" id="dlg-add" aria-labelledby="dlg-add-h">
      <form method="dialog" novalidate>
        <div class="dlg-h"><h2 id="dlg-add-h">Tambah tugas</h2><button class="iconbtn" type="button" data-close aria-label="Tutup">${icon('x')}</button></div>
        <div class="dlg-b">
          <div class="field"><label for="f-c">Mata kuliah</label><select id="f-c">${COURSES.map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></div>
          <div class="field" id="w-t"><label for="f-t">Judul tugas</label><input id="f-t" autocomplete="off" placeholder="Contoh: Makalah Struktur Bahasa">
            <p class="msg">${icon('alert')}Isi judul tugas dulu.</p></div>
          <div class="two">
            <div class="field" id="w-d"><label for="f-d">Deadline</label><input id="f-d" type="date" value="2026-12-04"></div>
            <div class="field"><label for="f-y">Jenis</label><select id="f-y"><option>Tugas Harian</option><option value="Project">Project</option><option>UTS</option><option>UAS</option></select></div>
          </div>
          <p class="msg" id="m-d" style="display:none;color:var(--dg);margin:-8px 0 0;font-size:.9rem;gap:6px">${icon('alert')}<span>Deadline tidak boleh sebelum tanggal tugas diberikan.</span></p>
          <details><summary>Opsi lain</summary>
            <div class="dlg-b" style="padding:0">
              <div class="field"><label for="f-g">Tanggal diberikan</label><input id="f-g" type="date" value="2026-11-27"></div>
              <div class="field"><label for="f-n">Catatan (opsional)</label><textarea id="f-n"></textarea></div>
            </div></details>
        </div>
        <div class="dlg-f"><button class="btn btn-s" type="button" data-close>Batal</button><button class="btn btn-p" type="submit">Simpan tugas</button></div>
      </form>
    </dialog>
    <dialog id="dlg-del" aria-labelledby="dlg-del-h">
      <div class="dlg-h"><h2 id="dlg-del-h">Hapus tugas ini?</h2></div>
      <div class="dlg-b"><p style="margin:0" id="dlg-del-t"></p><p style="margin:0;color:var(--t2)">Tugas dan milestone-nya dihapus dari browser ini. Ini tidak bisa dibatalkan.</p></div>
      <div class="dlg-f"><button class="btn btn-s" type="button" data-close>Batal</button><button class="btn btn-d" type="button" id="del-ok">Hapus tugas</button></div>
    </dialog>`);
}

let toastTimer;
function toast(msg) {
  const t = document.querySelector('.toast');
  t.innerHTML = icon('check') + esc(msg); t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
}

function initMode() {
  let mode = 'system';
  try { mode = localStorage.getItem('tsc-mode') || 'system'; } catch {}
  const apply = () => {
    if (mode === 'system') delete document.documentElement.dataset.mode; else document.documentElement.dataset.mode = mode;
    document.querySelectorAll('[data-mode-btn]').forEach(b => { b.innerHTML = icon(MODES[mode][0]); b.setAttribute('aria-label', MODES[mode][1] + '. Ganti tema'); });
  };
  apply();
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-mode-btn]')) return;
    mode = { system: 'light', light: 'dark', dark: 'system' }[mode];
    try { localStorage.setItem('tsc-mode', mode); } catch {}
    apply(); toast(MODES[mode][1]);
  });
}

function initCommon(onChange) {
  const add = document.getElementById('dlg-add'), del = document.getElementById('dlg-del');
  let delTarget;
  document.addEventListener('click', e => {
    const el = e.target;
    if (el.closest('[data-soon]')) { e.preventDefault(); toast(`Halaman ${el.closest('[data-soon]').dataset.soon} belum termasuk prototype ini.`); }
    if (el.closest('[data-add]')) add.showModal();
    if (el.closest('[data-close]')) el.closest('dialog').close();
    if (el.closest('[data-edit]')) { add.querySelector('h2').textContent = 'Ubah tugas'; add.showModal(); }
    if (el.closest('[data-del]')) { delTarget = el.closest('.task'); del.querySelector('#dlg-del-t').textContent = delTarget.querySelector('h3').textContent; del.showModal(); }
    const seg = el.closest('.seg button');
    if (seg) {
      const card = seg.closest('.task'), task = TASKS.find(t => t.id == card.dataset.id);
      task.p = +seg.dataset.v;
      card.outerHTML = taskCard(task, { actions: !!card.querySelector('.acts') });
      document.querySelector(`.task[data-id="${task.id}"] .seg button[data-v="${task.p}"]`).focus();
      toast(task.p === 100 ? `"${task.t}" selesai.` : `Progres disimpan: ${task.p}%.`);
      onChange?.();
    }
  });
  add.addEventListener('close', () => { add.querySelector('h2').textContent = 'Tambah tugas'; });
  document.getElementById('del-ok').addEventListener('click', () => {
    const id = +delTarget.dataset.id; TASKS.splice(TASKS.findIndex(t => t.id === id), 1);
    delTarget.remove(); del.close(); toast('Tugas dihapus.'); onChange?.();
  });
  add.querySelector('form').addEventListener('submit', e => {
    const t = add.querySelector('#f-t'), d = add.querySelector('#f-d'), g = add.querySelector('#f-g'), md = add.querySelector('#m-d');
    const noTitle = !t.value.trim(), badDate = d.value < g.value;
    add.querySelector('#w-t').classList.toggle('err', noTitle); t.setAttribute('aria-invalid', noTitle);
    add.querySelector('#w-d').classList.toggle('err', badDate); md.style.display = badDate ? 'flex' : 'none';
    if (noTitle || badDate) { e.preventDefault(); (noTitle ? t : d).focus(); return; }
    TASKS.push({ id: Date.now(), c: +add.querySelector('#f-c').value, t: t.value.trim(), type: add.querySelector('#f-y').value, dl: d.value, p: 0 });
    add.querySelector('form').reset(); toast('Tugas disimpan.'); onChange?.();
  });
}

window.Proto = { TODAY, week, COURSES, TASKS, MILESTONES, BULAN, HARI, status, taskCard, fmt, icon, days, shell, initMode, initCommon, toast };
