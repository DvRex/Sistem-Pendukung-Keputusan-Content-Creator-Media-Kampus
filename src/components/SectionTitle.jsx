// ============================================================
// KOMPONEN SECTION TITLE
// ============================================================
export default function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-6">
      <h2 className="text-2xl font-bold flex items-center gap-3">
        {Icon && (
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800/80 text-cyan-400 shadow-md shrink-0">
            {typeof Icon === 'string' ? (
              <span className="text-xl">{Icon}</span>
            ) : (
              <Icon className="w-5 h-5" />
            )}
          </span>
        )}
        <span className="bg-gradient-to-r from-white to-zinc-300 bg-clip-text text-transparent">{title}</span>
      </h2>
      {subtitle && <p className="text-zinc-400 text-xs sm:text-sm mt-1.5 ml-13">{subtitle}</p>}
    </div>
  );
}
