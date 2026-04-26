import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateTimeline, calculateProgress } from '../shared/utils/academicIntelligence';

const uid = (prefix) => `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

export const useAcademicStore = create(
    persist(
        (set, get) => ({
            courses: [],
            assignments: [],
            timelineNodes: [],
            semesterStartDate: '',
            isSemesterSetupDone: false,
            selectedDateFilter: null,

            setSemesterStart: (dateStr) => set({ semesterStartDate: dateStr, isSemesterSetupDone: true }),
            setSelectedDateFilter: (d) => set({ selectedDateFilter: d }),

            addCourse: (course) => set(st => ({
                courses: [...st.courses, { ...course, id: uid('course') }]
            })),

            deleteCourse: (id) => set(st => {
                const orphanIds = st.assignments.filter(a => a.courseId === id).map(a => a.id);
                return {
                    courses: st.courses.filter(c => c.id !== id),
                    assignments: st.assignments.filter(a => a.courseId !== id),
                    timelineNodes: st.timelineNodes.filter(tn => !orphanIds.includes(tn.assignmentId))
                };
            }),

            addAssignment: (payload) => set(st => {
                const course = st.courses.find(c => c.id === payload.courseId);
                if (!course) return st;

                const fresh = { ...payload, id: uid('assignment'), progress: payload.progress || 0 };
                const nodes = generateTimeline(fresh);

                return {
                    assignments: [...st.assignments, fresh],
                    timelineNodes: [...st.timelineNodes, ...nodes]
                };
            }),

            deleteAssignment: (id) => set(st => ({
                assignments: st.assignments.filter(a => a.id !== id),
                timelineNodes: st.timelineNodes.filter(tn => tn.assignmentId !== id)
            })),

            updateAssignmentProgress: (assignmentId, percent) => set(st => {
                const updatedAssignments = st.assignments.map(a =>
                    a.id === assignmentId ? { ...a, progress: percent } : a
                );

                const related = st.timelineNodes
                    .filter(tn => tn.assignmentId === assignmentId)
                    .sort((a, b) => new Date(a.date) - new Date(b.date));

                const cutoff = Math.round((percent / 100) * related.length);

                const updatedNodes = st.timelineNodes.map(tn => {
                    if (tn.assignmentId !== assignmentId) return tn;
                    const idx = related.findIndex(n => n.id === tn.id);
                    return { ...tn, completed: idx < cutoff };
                });

                return { assignments: updatedAssignments, timelineNodes: updatedNodes };
            }),

            toggleTimelineNode: (nodeId, completed) => set(st => {
                const updatedNodes = st.timelineNodes.map(tn =>
                    tn.id === nodeId ? { ...tn, completed } : tn
                );

                const target = st.timelineNodes.find(tn => tn.id === nodeId);
                let updatedAssignments = st.assignments;

                if (target) {
                    const nodesForAssignment = updatedNodes.filter(tn => tn.assignmentId === target.assignmentId);
                    const prog = calculateProgress(nodesForAssignment);
                    updatedAssignments = st.assignments.map(a =>
                        a.id === target.assignmentId ? { ...a, progress: prog } : a
                    );
                }

                return { timelineNodes: updatedNodes, assignments: updatedAssignments };
            }),

            resetStore: () => set({
                courses: [],
                assignments: [],
                timelineNodes: [],
                selectedDateFilter: null,
                isSemesterSetupDone: false
            })
        }),
        { name: 'academic-os-storage-v4' }
    )
);
