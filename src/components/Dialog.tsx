"use client";
import { useEffect, useId, useRef } from "react";
import { Icon } from "./Icon";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer: React.ReactNode;
  sheet?: boolean;
  onSubmit?: () => void;
  closable?: boolean;
}

/** Native <dialog>: focus trap, Esc, and backdrop come from the browser. */
export function Dialog({ open, onClose, title, children, footer, sheet, onSubmit, closable = true }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const body = (
    <>
      <div className="dlg-h">
        <h2 id={id}>{title}</h2>
        {closable && (
          <button type="button" className="iconbtn" onClick={onClose} aria-label="Tutup">
            <Icon name="x" />
          </button>
        )}
      </div>
      <div className="dlg-b">{children}</div>
      {footer && <div className="dlg-f">{footer}</div>}
    </>
  );

  return (
    <dialog
      ref={ref}
      className={`dlg${sheet ? " sheet" : ""}`}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        if (closable) onClose();
      }}
    >
      {open &&
        (onSubmit ? (
          <form noValidate onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>{body}</form>
        ) : body)}
    </dialog>
  );
}

export function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p className="msg" id={id}>
      <Icon name="alert" />
      {text}
    </p>
  );
}
