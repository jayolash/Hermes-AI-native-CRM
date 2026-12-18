"use client";

import { useEffect, type ReactNode } from "react";
import { Cancel01Icon, CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "./ui";

/** Bottom-centre toast (Figma "Toast" 3654:14173): a check, the message, an
 * optional blue text action (usually Undo) and a close ×. Disappears after 5 seconds. */
export function Toast({
  message,
  onUndo,
  onClose,
  action,
  icon,
}: {
  message: string;
  onUndo?: () => void;
  onClose: () => void;
  action?: { label: string; run: () => void };
  icon?: ReactNode;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [message, onClose]);
  const act = action ?? (onUndo ? { label: "Undo", run: onUndo } : undefined);
  return (
    <div className="toast" role="status">
      {icon ?? <Icon icon={CheckmarkCircle02Icon} color="var(--crm-icon-on-inverse)" />}
      <span className="toast-msg">{message}</span>
      {act && (
        <button
          className="toast-action"
          onClick={() => {
            act.run();
            onClose();
          }}
        >
          {act.label}
        </button>
      )}
      <button className="toast-close" aria-label="Dismiss" onClick={onClose}>
        <Icon icon={Cancel01Icon} color="var(--crm-icon-on-inverse)" />
      </button>
    </div>
  );
}
