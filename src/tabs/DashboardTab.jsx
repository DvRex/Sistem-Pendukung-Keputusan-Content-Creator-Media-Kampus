import { 
  ClipboardList, 
  Users, 
  ShieldCheck, 
  ShieldAlert, 
  Trophy, 
  Medal, 
  ArrowRight,
  Scale, 
  Layers, 
  Info,
  Award
} from 'lucide-react';
import Card from '../components/Card';
import { fmt } from '../utils';

export default function DashboardTab({ 
  criteria, 
  alternatives, 
  isConsistent, 
  CR, 
  winner, 
  ranking, 
  weights, 
  setActiveTab,
  onInspectCandidate 
}) {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Header */}
      <div className="relative py-8 text-center md:text-left md:flex md:items-center md:justify-between border-b border-zinc-900 pb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/20 border border-cyan-800/20 text-cyan-400 text-xs font-semibold mb-4 tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            Sistem Pendukung Keputusan
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent tracking-tight leading-none">
            Pemilihan Content Creator
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-3 max-w-xl leading-relaxed">
            Analisis keputusan multi-kriteria berbasis metode <span className="text-cyan-450 font-bold">SAW</span> (Simple Additive Weighting) dan pembobotan kriteria menggunakan <span className="text-cyan-400 font-bold">AHP</span> (Analytical Hierarchy Process).
          </p>
        </div>
        
        {/* Quick status pill */}
        <div className="mt-6 md:mt-0 flex flex-col items-center md:items-end justify-center">
          <span className="text-[9px] text-zinc-550 font-bold uppercase tracking-widest">Status Matriks AHP</span>
          <div className={`mt-1.5 flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-colors ${
            isConsistent 
              ? 'bg-emerald-950/20 border-emerald-800/35 text-emerald-400' 
              : 'bg-rose-950/20 border-rose-800/35 text-rose-400'
          }`}>
            {isConsistent ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
            <span className="text-xs font-bold tracking-wide">
              {isConsistent ? 'Bobot Konsisten' : 'Perlu Penyesuaian'}
            </span>
          </div>
        </div>
      </div>

      {/* Ringkasan Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-cyan-400 shadow-inner">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Kriteria Evaluasi</p>
              <p className="text-3xl font-extrabold mt-0.5 tracking-tight font-mono">{criteria.length}</p>
            </div>
          </div>
        </Card>
        
        <Card className="hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-cyan-400 shadow-inner">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Total Alternatif</p>
              <p className="text-3xl font-extrabold mt-0.5 tracking-tight font-mono">{alternatives.length}</p>
            </div>
          </div>
        </Card>

        <Card className="hover:scale-[1.01] transition-all duration-300" glow={isConsistent}>
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shadow-inner transition-colors ${
              isConsistent 
                ? 'bg-emerald-950/10 border-emerald-800/30 text-emerald-400' 
                : 'bg-rose-950/10 border-rose-850/30 text-rose-400'
            }`}>
              {isConsistent ? <ShieldCheck className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
            </div>
            <div>
              <p className="text-zinc-500 text-xs font-semibold uppercase tracking-wider">Consistency Ratio (CR)</p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <p className="text-2xl font-extrabold tracking-tight font-mono">{fmt(CR)}</p>
                <span className={`text-[9px] font-black uppercase tracking-wider ${isConsistent ? 'text-emerald-400' : 'text-rose-450'}`}>
                  {isConsistent ? 'Konsisten' : 'Tidak Konsisten'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Winner & Leaderboard Section */}
      {winner && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Winner Showcase */}
          <Card className="lg:col-span-3 overflow-hidden flex flex-col justify-between border-cyan-800/20 animate-gold-glow relative min-h-[220px]" glow>
            <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-amber-500/10 via-transparent to-transparent pointer-events-none rounded-full blur-2xl" />
            
            <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center text-white shadow-lg shadow-amber-500/20 shrink-0">
                <Trophy className="w-10 h-10" />
              </div>
              <div className="text-center sm:text-left space-y-1">
                <span className="text-[10px] text-amber-500 font-extrabold uppercase tracking-widest bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
                  Rekomendasi Utama
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white mt-2 tracking-tight">
                  {winner.name}
                </h2>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mt-1">
                  Memperoleh skor tertinggi berdasarkan penggabungan preferensi pembobotan AHP dan perangkingan SAW.
                </p>
                {!isConsistent && (
                  <p className="text-rose-405 text-xs mt-3 flex items-center justify-center sm:justify-start gap-1 font-bold">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    Catatan: Matriks AHP belum konsisten (CR &gt; 0.10)
                  </p>
                )}
              </div>
            </div>

            <div className="relative border-t border-zinc-900 mt-6 pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-xs text-zinc-550 font-bold uppercase tracking-wider block">Nilai Preferensi Akhir (Vi)</span>
                <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-500 tracking-tight font-mono">
                  {fmt(winner.vi)}
                </p>
              </div>
              <button 
                onClick={() => onInspectCandidate(winner)}
                className="px-4.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-xs flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer btn-tactile shadow-md shadow-cyan-500/10"
              >
                Lihat Analisis Profil
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Card>

          {/* Top Leaderboard */}
          <Card className="lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3 mb-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                  <Award className="w-4.5 h-4.5 text-cyan-400" />
                  Top 3 Alternatif
                </h3>
                <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider">Vi</span>
              </div>
              
              <div className="space-y-2.5">
                {ranking.slice(0, 3).map((r, idx) => {
                  const colors = [
                    { border: 'border-amber-500/20 bg-amber-500/5', text: 'text-amber-500', medal: 'text-amber-500' },
                    { border: 'border-zinc-500/20 bg-zinc-500/5', text: 'text-zinc-300', medal: 'text-zinc-400' },
                    { border: 'border-amber-700/20 bg-amber-700/5', text: 'text-amber-600', medal: 'text-amber-700' }
                  ];
                  const scheme = colors[idx] || { border: 'border-zinc-850 bg-zinc-900/10', text: 'text-cyan-400', medal: 'text-zinc-500' };
                  
                  return (
                    <div 
                      key={r.id} 
                      onClick={() => onInspectCandidate(r)}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border ${scheme.border} transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer`}
                      title="Klik untuk melihat analisis profil"
                    >
                      <div className="flex items-center gap-3">
                        <span className="shrink-0">
                          <Medal className={`w-5 h-5 ${scheme.medal}`} />
                        </span>
                        <div>
                          <p className="font-bold text-sm text-zinc-200">{r.name}</p>
                          <p className="text-[9px] text-zinc-550 font-bold uppercase tracking-wider mt-0.5">Rank {r.rank}</p>
                        </div>
                      </div>
                      <span className={`font-mono text-sm font-extrabold ${scheme.text}`}>{fmt(r.vi)}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-center mt-4 pt-3 border-t border-zinc-900">
              <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider block">
                Total: {alternatives.length} alternatif dianalisis
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* Navigation Shortcut Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
          Langkah Analisis
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { tab: 'ahp', icon: Scale, label: 'Pembobotan AHP', desc: 'Kelola matriks perbandingan berpasangan kriteria', accent: 'group-hover:text-cyan-400 group-hover:border-cyan-500/30' },
            { tab: 'saw', icon: Layers, label: 'Input Alternatif', desc: 'Kelola alternatif & kuesioner nilai kriteria', accent: 'group-hover:text-cyan-400 group-hover:border-cyan-500/30' },
            { tab: 'hasil', icon: Trophy, label: 'Analisis Hasil', desc: 'Lihat perangkingan terperinci & visualisasi', accent: 'group-hover:text-cyan-400 group-hover:border-cyan-500/30' },
            { tab: 'tentang', icon: Info, label: 'Info Teori', desc: 'Pelajari dasar akademis rumus AHP & SAW', accent: 'group-hover:text-cyan-400 group-hover:border-cyan-500/30' },
          ].map(item => {
            const ShortcutIcon = item.icon;
            return (
              <button
                key={item.tab}
                id={`shortcut-${item.tab}`}
                onClick={() => setActiveTab(item.tab)}
                className="group p-5 rounded-2xl bg-zinc-900/30 border border-zinc-805 hover:border-zinc-700/80 text-left transition-all duration-305 hover:scale-[1.02] hover:bg-zinc-900/50 active:scale-[0.98] flex flex-col justify-between h-[155px] shadow-sm hover:shadow-md btn-tactile"
              >
                <div className={`w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-400 transition-all ${item.accent}`}>
                  <ShortcutIcon className="w-4.5 h-4.5" />
                </div>
                <div>
                  <p className="font-bold text-sm text-zinc-200 group-hover:text-white transition-colors">{item.label}</p>
                  <p className="text-zinc-500 text-xs mt-1.5 leading-relaxed truncate-2-lines">{item.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
