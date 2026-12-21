import React, { useEffect } from 'react';

export const Modal = ({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col justify-end sm:justify-center items-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn overflow-y-auto"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Click outside backdrop to close */}
      <div className="fixed inset-0 z-0 bg-transparent" onClick={onClose} aria-hidden="true" />

      {/* Modal Card Dialog Container */}
      <div
        className={`relative w-full ${maxWidth} bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 z-10 flex flex-col max-h-[92dvh] sm:max-h-[88vh] transition-all overflow-hidden my-auto sm:my-0`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile handle indicator */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-slate-50 flex-shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-slate-300" />
        </div>

        {/* Sticky Header */}
        <div className="flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 border-b border-slate-200 bg-slate-50 flex-shrink-0">
          <h3 className="text-base sm:text-lg font-black text-slate-900 pr-2 truncate">{title}</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 transition-colors flex items-center justify-center flex-shrink-0 touch-target"
            aria-label="Close modal"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Scrollable Content Body with min-h-0 and generous bottom scroll padding */}
        <div
          className="p-5 sm:p-6 pb-28 sm:pb-8 overflow-y-auto flex-1 min-h-0 overscroll-contain"
          style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
