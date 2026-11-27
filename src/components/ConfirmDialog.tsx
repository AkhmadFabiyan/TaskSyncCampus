"use client";
import { Dialog } from "./Dialog";

interface Props {
  open: boolean;
  title: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  children: React.ReactNode;
  confirmDisabled?: boolean;
}

export function ConfirmDialog({ open, title, confirmLabel, onConfirm, onClose, children, confirmDisabled }: Props) {
  return (
    <Dialog open={open} onClose={onClose} title={title}
      footer={
        <>
          <button type="button" className="btn btn-s" onClick={onClose}>Batal</button>
          <button type="button" className="btn btn-d" onClick={onConfirm} disabled={confirmDisabled}>{confirmLabel}</button>
        </>
      }>
      {children}
    </Dialog>
  );
}
