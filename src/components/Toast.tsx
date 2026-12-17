"use client";

import { useEffect, type ReactNode } from "react";

/** Bottom-centre toast with an optional Undo or other action. Disappears after 5 seconds. */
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
      {icon}
      <span>{message}</span>
      {act && (
        <button
          className="btn"
          onClick={() => {
            act.run();
            onClose();
          }}
        >
          {act.label}
        </button>
      )}
    </div>
  );
}
