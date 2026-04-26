import React, { useState, useEffect } from 'react';
import { CourseSidebar } from '../../courses/components/CourseSidebar';
import { AssignmentBoard } from '../../assignments/components/AssignmentBoard';
import { TimelinePanel } from '../../timeline/components/TimelinePanel';
import { CalendarView } from '../../calendar/components/CalendarView';
import { SemesterSetupModal } from './SemesterSetupModal';
import { DashboardInsights } from './DashboardInsights';
import { BrandingFooter } from '../../../shared/ui/BrandingFooter';
import { useAcademicStore } from '../../../store/useAcademicStore';

const SEED_COURSES = [
    { name: 'Bahasa Indonesia', lecturer: '', day: 'Monday', time: '08:40' },
    { name: 'Pancasila', lecturer: '', day: 'Tuesday', time: '08:40' },
    { name: 'Landasan Filosofis Pendidikan', lecturer: '', day: 'Wednesday', time: '08:40' },
    { name: 'Pengembangan Media Visual', lecturer: '', day: 'Wednesday', time: '12:00' },
    { name: 'Desain dan Strategi Pembelajaran', lecturer: '', day: 'Thursday', time: '07:00' },
    { name: 'Kajian Kurikulum', lecturer: '', day: 'Thursday', time: '12:00' },
];

const SEED_TASKS = [
    { courseName: "Bahasa Indonesia", title: "Makalah Struktur Bahasa", givenDate: "2026-04-15", deadline: "2026-04-20", progress: 75, taskType: "Tugas Harian" },
    { courseName: "Pancasila", title: "Refleksi Nilai Pancasila", givenDate: "2026-04-16", deadline: "2026-04-22", progress: 25, taskType: "Tugas Harian" },
    { courseName: "Kajian Kurikulum", title: "Review Kurikulum Lama", givenDate: "2026-04-10", deadline: "2026-04-21", progress: 100, taskType: "Tugas Harian" },
    { courseName: "Pengembangan Media Visual", title: "Desain Poster Lama", givenDate: "2026-04-12", deadline: "2026-04-23", progress: 50, taskType: "Tugas Harian" },
    { courseName: "Desain dan Strategi Pembelajaran", title: "Analisis Metode Lama", givenDate: "2026-04-11", deadline: "2026-04-19", progress: 25, taskType: "Tugas Harian" },
    { courseName: "Bahasa Indonesia", title: "Ringkasan Artikel Ilmiah", givenDate: "2026-04-26", deadline: "2026-04-26", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Pancasila", title: "Quiz Online", givenDate: "2026-04-26", deadline: "2026-04-26", progress: 25, taskType: "Tugas Harian" },
    { courseName: "Pengembangan Media Visual", title: "Draft Storyboard", givenDate: "2026-04-26", deadline: "2026-04-26", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Kajian Kurikulum", title: "Diskusi Kurikulum", givenDate: "2026-04-26", deadline: "2026-04-26", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Desain dan Strategi Pembelajaran", title: "RPP Sederhana", givenDate: "2026-04-25", deadline: "2026-04-28", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Landasan Filosofis Pendidikan", title: "Analisis Tokoh", givenDate: "2026-04-25", deadline: "2026-04-29", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Kajian Kurikulum", title: "Presentasi Kurikulum", givenDate: "2026-04-26", deadline: "2026-04-28", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Bahasa Indonesia", title: "Latihan EYD", givenDate: "2026-04-26", deadline: "2026-04-27", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Pengembangan Media Visual", title: "Desain Infografis", givenDate: "2026-04-26", deadline: "2026-05-02", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Pancasila", title: "Makalah Ideologi", givenDate: "2026-04-26", deadline: "2026-05-03", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Desain dan Strategi Pembelajaran", title: "Evaluasi Pembelajaran", givenDate: "2026-04-26", deadline: "2026-05-04", progress: 0, taskType: "Tugas Harian" },
    { courseName: "Landasan Filosofis Pendidikan", title: "Makalah Filsafat", givenDate: "2026-04-26", deadline: "2026-05-05", progress: 0, taskType: "Tugas Harian" },
];

export function AcademicDashboard() {
    const [selectedCourseId, setSelectedCourseId] = useState(null);
    const { addCourse, courses, addAssignment } = useAcademicStore();

    useEffect(() => { document.title = "TaskSync Campus"; }, []);

    useEffect(() => {
        if (localStorage.getItem('seed_v5_main')) return;
        SEED_COURSES.forEach(c => addCourse(c));
        localStorage.setItem('seed_v5_main', 'true');
    }, [addCourse]);

    useEffect(() => {
        if (localStorage.getItem('seed_v5_tasks') || courses.length === 0) return;
        SEED_TASKS.forEach(t => {
            const match = courses.find(c => c.name.includes(t.courseName));
            if (match) addAssignment({ ...t, courseId: match.id, description: '' });
        });
        localStorage.setItem('seed_v5_tasks', 'true');
    }, [courses, addAssignment]);

    return (
        <>
            <SemesterSetupModal />
            <div className="app-wrapper">
                <header className="app-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                            src="/logo.png"
                            alt="TaskSync Campus"
                            onContextMenu={e => e.preventDefault()}
                            draggable="false"
                            style={{ width: 40, height: 40, objectFit: 'contain', userSelect: 'none', pointerEvents: 'none' }}
                        />
                        <div>
                            <h1 className="text-gradient">TaskSync Campus</h1>
                            <p style={{ margin: '2px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)', letterSpacing: '1px', textTransform: 'uppercase' }}>Academic Operating System</p>
                        </div>
                    </div>
                </header>

                <DashboardInsights />

                <main className="layout-container">
                    <div className="layout-sidebar">
                        <CourseSidebar selectedCourseId={selectedCourseId} onSelectCourse={setSelectedCourseId} />
                    </div>
                    <div className="layout-main">
                        <AssignmentBoard selectedCourseId={selectedCourseId} />
                    </div>
                    <div className="layout-right">
                        <CalendarView />
                        <TimelinePanel />
                    </div>
                </main>

                <BrandingFooter />
            </div>
        </>
    );
}
