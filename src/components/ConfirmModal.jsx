import { X, AlertTriangle } from 'lucide-react';

export default function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Yakin", 
  cancelText = "Batal",
  isDanger = true
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-md bg-zinc-900/90 border border-zinc-800 rounded-2xl shadow-2xl p-6 overflow-hidden animate-scaleIn pointer-events-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-350 p-1.5 rounded-lg bg-zinc-950/40 border border-zinc-850 hover:border-zinc-800 transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 
            ${isDanger 
              ? 'bg-rose-500/10 border border-rose-500/20 text-rose-500' 
              : 'bg-amber-500/10 border border-amber-500/20 text-amber-500'
            }`}
          >
            <AlertTriangle className="w-5 h-5 animate-pulse" />
          </div>
          <div className="space-y-2 pr-6">
            <h3 className="text-base font-extrabold text-zinc-100">{title}</h3>
            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-zinc-950 border border-zinc-850 hover:border-zinc-800 text-zinc-400 hover:text-zinc-200 font-semibold text-xs transition-all cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all cursor-pointer
              ${isDanger
                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'
                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 hover:bg-amber-500/30'
              }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
