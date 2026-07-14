import React from "react";

export default function BackButton({ onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group inline-flex items-center gap-2 mb-5 pl-1.5 pr-4 py-1.5 rounded-full
        border border-powder bg-white text-heading font-sans font-bold text-sm
        hover:border-french/50 hover:bg-seashell cursor-pointer transition-colors ${className}`}
    >
      <span
        className="flex items-center justify-center w-6 h-6 rounded-full bg-seashell text-french
          transition-transform duration-150 group-hover:-translate-x-0.5"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
      </span>
      Volver
    </button>
  );
}
