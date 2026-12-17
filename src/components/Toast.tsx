"use client";

import { useEffect } from "react";

/** Bottom-centre toast with an optional Undo. Disappears after 5 seconds. */
export function Toast({ message, onUndo, onClose }: { message: string; onUndo?: () => void; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 5000);
    return () => clearTimeout(t);
  }, [message, onClose]);
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      {onUndo && (
        <button
          className="btn"
          onClick={() => {
            onUndo();
            onClose();
          }}
        >
          Undo
        </button>
      )}
    </div>
  );
}
