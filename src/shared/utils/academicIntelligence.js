export function parseLocalDate(dateStr) {
    if (!dateStr) return new Date();
    const [y, m, d] = dateStr.split('-');
    return new Date(y, m - 1, d);
}

export function calculateAcademicWeek(dateStr, semesterStart) {
    if (!semesterStart) return 1;
    const target = parseLocalDate(dateStr);
    const start = parseLocalDate(semesterStart);
    if (target < start) return 0;

    const diffMs = Math.abs(target - start);
    const days = Math.ceil(diffMs / 86400000);
    return Math.min(Math.ceil(days / 7), 16);
}

export function generateTimeline(assignment) {
    const given = parseLocalDate(assignment.givenDate);
    const deadline = parseLocalDate(assignment.deadline);

    let span = Math.ceil((deadline - given) / 86400000);
    if (span < 1) span = 1;

    let phases = 1;
    if (assignment.taskType === 'UAS' || assignment.taskType === 'UTS') {
        phases = Math.max(3, Math.min(span, 5));
    } else if (assignment.taskType === 'Project') {
        phases = Math.max(2, Math.min(span, 4));
    }

    const nodes = [];
    const prog = assignment.progress || 0;
    const completedCount = Math.round((prog / 100) * phases);

    for (let i = 0; i < phases; i++) {
        const stepDate = new Date(given);
        stepDate.setDate(given.getDate() + Math.ceil((span / phases) * (i + 1)));

        let title = `Fase ${i + 1}: Pengecekan`;
        if (i === 0 && phases > 1) title = 'Fase 1: Riset & Penyusunan Outline';
        if (i === phases - 1 && phases > 1) title = 'Fase Akhir: Revisi & Pengumpulan';
        if (assignment.taskType === 'Tugas Harian' && phases === 1) title = 'Kerjakan & Kumpulkan';

        const pad = (n) => String(n).padStart(2, '0');
        const dateStr = `${stepDate.getFullYear()}-${pad(stepDate.getMonth() + 1)}-${pad(stepDate.getDate())}`;

        nodes.push({
            id: `tn-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
            assignmentId: assignment.id,
            date: dateStr,
            title,
            completed: i < completedCount
        });
    }

    return nodes;
}

export function calculateProgress(nodes) {
    if (!nodes || !nodes.length) return 0;
    const done = nodes.filter(n => n.completed).length;
    return Math.round((done / nodes.length) * 100);
}

export function getDeadlineStatus(deadlineStr, progress) {
    if (progress === 100) return { label: 'Tugas Selesai', variant: 'success' };

    const dl = parseLocalDate(deadlineStr);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    dl.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil((dl - now) / 86400000);

    if (diffDays < 0) return { label: 'Tugas Terlambat!', variant: 'danger' };
    if (diffDays === 0) return { label: 'Deadline Hari Ini!', variant: 'danger' };
    if (diffDays === 1) return { label: 'Besok Deadline!', variant: 'warning' };
    if (diffDays <= 3) return { label: `${diffDays} hari lagi`, variant: 'warning' };
    return { label: 'Masih Aman', variant: 'primary' };
}

export function formatTanggal(dateStr) {
    if (!dateStr) return "-";
    return parseLocalDate(dateStr).toLocaleDateString("id-ID", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
}

export function getTodayStr() {
    const t = new Date();
    t.setMinutes(t.getMinutes() - t.getTimezoneOffset());
    return t.toISOString().split('T')[0];
}

export function isToday(dateStr) {
    return dateStr === getTodayStr();
}
