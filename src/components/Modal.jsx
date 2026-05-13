import React from "react";
import { X } from "lucide-react";

export default function Modal({ children, onClose, title }) {
  return (
    <div className="overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal animate-pop">
        <button className="modal-close" onClick={onClose}><X size={14} /></button>
        {title && <h3 className="font-display" style={{ marginBottom: 20, fontSize: "1.3rem" }}>{title}</h3>}
        {children}
      </div>
    </div>
  );
}
