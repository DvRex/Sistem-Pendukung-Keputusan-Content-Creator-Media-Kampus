// ============================================================
// KOMPONEN CARD WRAPPER
// ============================================================
export default function Card({ children, className = '', glow = false }) {
  return (
    <div className={`relative rounded-2xl border border-zinc-800/80 bg-zinc-900/30 backdrop-blur-md p-6 shadow-xl transition-all duration-300 hover:border-zinc-700/80 hover:shadow-2xl hover:bg-zinc-900/40 ${glow ? 'shadow-cyan-950/20 border-cyan-800/30 hover:border-cyan-500/30' : ''} ${className}`}>
      {children}
    </div>
  );
}
