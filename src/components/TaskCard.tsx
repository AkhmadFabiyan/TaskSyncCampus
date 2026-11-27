"use client";
import { useId } from "react";
import {
  deadlineStatus, formatShort, PROGRESS_VALUES, statusLabel, typeLabel,
  type Assignment, type DeadlineStatus,
} from "@/lib/domain";
import { useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { Icon, type IconName } from "./Icon";

const STATUS_ICON: Record<DeadlineStatus, IconName> = {
  DONE: "check", LATE: "alert", TODAY: "clock", SOON: "clock", LATER: "cal",
};

export function StatusBadge({ a, today }: { a: Assignment; today: string }) {
  const s = deadlineStatus(a, today);
  return (
    <span className={`badge b-${s}`}>
      <Icon name={STATUS_ICON[s]} />
      {statusLabel(a, today)}
    </span>
  );
}

interface Props {
  a: Assignment;
  course: string;
  today: string;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function TaskCard({ a, course, today, onEdit, onDelete }: Props) {
  const setProgress = useStore((s) => s.setProgress);
  const toast = useUi((s) => s.showToast);
  const labelId = useId();
  const s = deadlineStatus(a, today);

  return (
    <li className={`task${s === "LATE" ? " late" : ""}${s === "DONE" ? " done" : ""}`}>
      <div className="row">
        <p className="meta">{course} · {typeLabel(a.type)}</p>
        {(onEdit || onDelete) && (
          <div className="acts">
            {onEdit && (
              <button type="button" className="iconbtn" onClick={onEdit} aria-label={`Ubah ${a.title}`}>
                <Icon name="edit" />
              </button>
            )}
            {onDelete && (
              <button type="button" className="iconbtn" onClick={onDelete} aria-label={`Hapus ${a.title}`}>
                <Icon name="trash" />
              </button>
            )}
          </div>
        )}
      </div>
      <h3>{a.title}</h3>
      <div className="row">
        <span>Deadline: {formatShort(a.deadline)}</span>
        <StatusBadge a={a} today={today} />
      </div>
      <p className="seg-l" id={labelId}>Progres (%)</p>
      <div className="seg" role="group" aria-labelledby={labelId}>
        {PROGRESS_VALUES.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={a.progress === v}
            onClick={() => {
              if (a.progress === v) return;
              setProgress(a.id, v);
              toast(v === 100 ? `"${a.title}" selesai.` : `Progres disimpan: ${v}%.`);
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </li>
  );
}
