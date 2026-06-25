import { useMemo } from 'react';
import { 
  X, 
  TrendingUp, 
  TrendingDown, 
  Award, 
  CheckCircle2, 
  HelpCircle,
  Activity,
  AlertTriangle
} from 'lucide-react';
import { 
  RadarChart, 
  Radar, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer 
} from 'recharts';
import { fmt, fmtShort } from '../utils';

export default function CandidateModal({ 
  isOpen, 
  onClose, 
  candidate, 
  criteria, 
  weights 
}) {
  if (!isOpen || !candidate) return null;

  // Analisis otomatis kekuatan dan kelemahan
  const analysis = useMemo(() => {
    if (!candidate || !criteria) return null;

    const mapped = candidate.values.map((val, idx) => ({
      id: criteria[idx]?.id || `C${idx + 1}`,
      name: criteria[idx]?.name || `C${idx + 1}`,
      val,
      type: criteria[idx]?.type || 'benefit',
      weight: weights[idx] || 0,
      weightedContribution: (val / 100) * (weights[idx] || 0) // Normalisasi dasar untuk visualisasi kontribusi
    }));

    // Cari nilai tertinggi & terendah
    const sortedByVal = [...mapped].sort((a, b) => b.val - a.val);
    const maxCrit = sortedByVal[0];
    const minCrit = sortedByVal[sortedByVal.length - 1];

    // Cari kriteria dengan bobot AHP tertinggi
    const mappedWeights = mapped.map((m, idx) => ({ ...m, idx }));
    mappedWeights.sort((a, b) => b.weight - a.weight);
    const highestWeightCrit = mappedWeights[0];

    // Performa di kriteria utama
    const performsWellOnHighest = candidate.values[highestWeightCrit.idx] >= 75;

    return {
      mapped,
      maxCrit,
      minCrit,
      highestWeightCrit,
      performsWellOnHighest
    };
  }, [candidate, criteria, weights]);

  // Data untuk grafik radar mini
  const radarData = useMemo(() => {
    if (!analysis) return [];
    return analysis.mapped.map(item => ({
      subject: item.id,
      value: item.val,
      fullMark: 100
    }));
  }, [analysis]);

  // Skema warna header modal berdasarkan peringkat
  const rankTheme = useMemo(() => {
    const r = candidate.rank;
    if (r === 1) return {
      bg: 'from-amber-500/20 via-yellow-600/10 to-transparent border-amber-500/30',
      text: 'text-amber-400',
      badge: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
      glow: 'shadow-amber-500/10'
    };
    if (r === 2) return {
      bg: 'from-zinc-500/10 via-zinc-650/5 to-transparent border-zinc-700/60',
      text: 'text-zinc-350',
      badge: 'bg-zinc-500/20 text-zinc-350 border border-zinc-500/20',
      glow: ''
    };
    if (r === 3) return {
      bg: 'from-orange-700/10 via-orange-800/5 to-transparent border-orange-700/20',
      text: 'text-orange-400',
      badge: 'bg-orange-600/20 text-orange-400 border border-orange-600/30',
      glow: ''
    };
    return {
      bg: 'from-cyan-950/20 via-zinc-900/10 to-transparent border-zinc-850',
      text: 'text-cyan-400',
      badge: 'bg-zinc-900 text-zinc-400 border border-zinc-800',
      glow: ''
    };
  }, [candidate]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Backdrop Blur */}
      <div 
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Container */}
      <div className={`relative bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl ${rankTheme.glow} animate-fadeIn z-10 flex flex-col max-h-[90vh]`}>
        
        {/* Header Modal */}
        <div className={`px-6 py-5 bg-gradient-to-b ${rankTheme.bg} border-b border-zinc-900 flex items-center justify-between`}>
          <div>
            <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase ${rankTheme.badge}`}>
              Peringkat {candidate.rank}
            </span>
            <h3 className="text-xl font-black text-white mt-1.5 tracking-tight">{candidate.name}</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg border border-zinc-850 hover:border-zinc-700 bg-zinc-900/40 text-zinc-400 hover:text-white transition-all duration-200 btn-tactile cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Radar Chart Visualizer */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 flex flex-col items-center">
            <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider mb-2">Radar Profil Kriteria (Skala 1-100)</span>
            <div className="w-full h-44">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#71717a', fontSize: 9, fontWeight: 'bold' }} />
                  <PolarRadiusAxis tick={{ fill: '#3f3f46', fontSize: 8 }} domain={[0, 100]} angle={30} />
                  <Radar
                    name={candidate.name}
                    dataKey="value"
                    stroke="var(--color-cyan-500)"
                    fill="var(--color-cyan-500)"
                    fillOpacity={0.15}
                    strokeWidth={1.5}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Analisis Kekuatan & Kelemahan */}
          {analysis && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-450 flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-cyan-400" />
                Analisis Kinerja Alternatif
              </h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Kekuatan */}
                <div className="p-3 bg-zinc-900/30 border border-zinc-850 rounded-xl flex gap-2.5">
                  <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-bold uppercase">Kekuatan Utama</span>
                    <span className="text-xs text-zinc-300 mt-1 font-semibold block">
                      {analysis.maxCrit.name}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">Skor: {analysis.maxCrit.val}/100</span>
                  </div>
                </div>

                {/* Kelemahan */}
                <div className="p-3 bg-zinc-900/30 border border-zinc-850 rounded-xl flex gap-2.5">
                  <TrendingDown className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] text-zinc-550 block font-bold uppercase">Area Terlemah</span>
                    <span className="text-xs text-zinc-300 mt-1 font-semibold block">
                      {analysis.minCrit.name}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">Skor: {analysis.minCrit.val}/100</span>
                  </div>
                </div>
              </div>

              {/* Rekomendasi/Kesimpulan Keputusan */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 text-xs leading-relaxed text-zinc-400">
                <span className="text-zinc-300 font-bold block mb-1">Rekomendasi SPK:</span>
                Kandidat memiliki nilai preferensi akhir sebesar <strong className="text-cyan-400 font-mono">{fmt(candidate.vi)}</strong>.{' '}
                {analysis.performsWellOnHighest ? (
                  <span>
                    Kandidat ini memiliki performa yang <strong>sangat baik</strong> pada kriteria dengan bobot terbesar ({analysis.highestWeightCrit.name} = {analysis.highestWeightCrit.val}/100), menjadikannya aset pilihan yang stabil dan kuat.
                  </span>
                ) : (
                  <span>
                    Meskipun memiliki kekuatan di beberapa area, kandidat kurang unggul pada kriteria dengan bobot terpenting ({analysis.highestWeightCrit.name} = {analysis.highestWeightCrit.val}/100). Hal ini menjadi faktor yang menahan perolehan skor totalnya.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Rincian Kriteria */}
          {analysis && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-450">Rincian Kontribusi Skor</h4>
              <div className="overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950/20 text-xs">
                <div className="grid grid-cols-4 bg-zinc-900/60 p-2.5 text-zinc-400 font-bold border-b border-zinc-900">
                  <span className="col-span-2">Kriteria</span>
                  <span className="text-center">Nilai</span>
                  <span className="text-right">Kontribusi Bobot</span>
                </div>
                <div className="divide-y divide-zinc-900">
                  {analysis.mapped.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-4 p-2.5 items-center hover:bg-zinc-900/10">
                      <div className="col-span-2 flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-cyan-400 font-bold">{item.id}</span>
                        <span className="text-zinc-300 font-semibold">{item.name}</span>
                      </div>
                      <span className="text-center font-mono text-zinc-300">{item.val}</span>
                      <span className="text-right font-mono font-bold text-cyan-400">+{fmtShort(item.weightedContribution)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Modal */}
        <div className="px-6 py-4 bg-zinc-950 border-t border-zinc-900 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 hover:border-zinc-700 text-xs font-semibold btn-tactile cursor-pointer"
          >
            Tutup Analisis
          </button>
        </div>

      </div>
    </div>
  );
}
