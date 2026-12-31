"use client";

/*
 * Popovers and modal dialogs. A popover closes on an outside click or
 * Escape; a modal dims the page, traps nothing fancy, and closes on Escape.
 */
import { useEffect, useId, useState } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "./ui";

export function usePopover() {
  const [open, setOpen] = useState(false);
  // The anchor is found by a data attribute rather than a ref, so render
  // code can read `open` freely. Spread `anchor` on the wrapping element.
  const id = useId();
  const anchor = { "data-pop": id };
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const node = document.querySelector(`[data-pop="${CSS.escape(id)}"]`);
      if (!node?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, id]);
  return { open, setOpen, anchor };
}

export function Modal({
  title,
  sub,
  onClose,
  footer,
  width = 560,
  className,
  children,
}: {
  title: string;
  sub?: string;
  onClose: () => void;
  footer?: React.ReactNode;
  width?: number;
  className?: string;
  children?: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="modal-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${className ? ` ${className}` : ""}`} role="dialog" aria-modal="true" aria-label={title} style={{ width }}>
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {sub && <p>{sub}</p>}
          </div>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            <Icon icon={Cancel01Icon} />
          </button>
        </div>
        {children && <div className="modal-body">{children}</div>}
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
