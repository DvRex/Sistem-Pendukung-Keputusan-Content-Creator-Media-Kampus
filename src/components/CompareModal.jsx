import { useState, useMemo } from 'react';
import { X, GitCompare, ArrowRight, ShieldAlert } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { fmt } from '../utils';

export default function CompareModal({ 
  isOpen, 
  onClose, 
  alternatives, 
  criteria, 
  ranking 
}) {
  const [alt1Index, setAlt1Index] = useState(0);
  const [alt2Index, setAlt2Index] = useState(1);

  // Sync state if index becomes invalid due to alternative deletions
  const c1 = alternatives[alt1Index] || alternatives[0];
  const c2 = alternatives[alt2Index] || alternatives[1];

  const chartData = useMemo(() => {
    if (!c1 || !c2 || !criteria) return [];
    return criteria.map((crit, idx) => ({
      name: crit.id,
      [c1.name]: c1.values[idx] || 0,
      [c2.name]: c2.values[idx] || 0,
    }));
  }, [c1, c2, criteria]);

  // Perhitungan analisis perbedaan kriteria
  const comparisonRows = useMemo(() => {
    if (!c1 || !c2 || !criteria) return [];
    return criteria.map((crit, idx) => {
      const v1 = c1.values[idx] || 0;
      const v2 = c2.values[idx] || 0;
      const diff = v1 - v2;
      return {
        id: crit.id,
        name: crit.name,
        type: crit.type,
        v1,
        v2,
        diff,
        winner: diff > 0 ? c1.name : diff < 0 ? c2.name : 'Seri'
      };
    });
  }, [c1, c2, criteria]);

  if (!isOpen || !c1 || !c2) return null;

  // Mendapatkan detail preferensi akhir (Vi) dari ranking
  const r1 = ranking.find(r => r.id === c1.id) || { vi: 0, rank: '-' };
  const r2 = ranking.find(r => r.id === c2.id) || { vi: 0, rank: '-' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-fadeIn z-10 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-5 bg-gradient-to-b from-cyan-950/20 via-zinc-900/10 to-transparent border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center">
              <GitCompare className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-200">Perbandingan Kandidat</h3>
              <p className="text-[10px] text-zinc-550 font-medium uppercase tracking-wider">Side-by-side analysis</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg border border-zinc-850 hover:border-zinc-700 bg-zinc-900/40 text-zinc-400 hover:text-white transition-all duration-200 btn-tactile cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {/* Pemilihan Dropdown Kandidat */}
          <div className="grid grid-cols-2 gap-4 bg-zinc-950/50 p-4 rounded-xl border border-zinc-900">
            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-1.5">Kandidat Pertama</label>
              <select
                value={alt1Index}
                onChange={(e) => setAlt1Index(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all cursor-pointer text-xs font-bold w-full"
              >
                {alternatives.map((alt, idx) => (
                  <option key={alt.id} value={idx} disabled={idx === alt2Index}>{alt.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] text-zinc-500 font-bold uppercase block mb-1.5">Kandidat Kedua</label>
              <select
                value={alt2Index}
                onChange={(e) => setAlt2Index(Number(e.target.value))}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 transition-all cursor-pointer text-xs font-bold w-full"
              >
                {alternatives.map((alt, idx) => (
                  <option key={alt.id} value={idx} disabled={idx === alt1Index}>{alt.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Perbandingan Skor Vi Akhir */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 text-center">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">Peringkat & Skor Akhir</span>
              <p className="text-lg font-black text-cyan-400 mt-1">{c1.name}</p>
              <div className="flex justify-center gap-3 mt-1.5 text-xs font-mono">
                <span className="text-zinc-500">Rank: <strong className="text-zinc-300">#{r1.rank}</strong></span>
                <span className="text-zinc-500">Vi: <strong className="text-zinc-300">{fmt(r1.vi)}</strong></span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 text-center">
              <span className="text-[10px] text-zinc-500 font-bold uppercase block">Peringkat & Skor Akhir</span>
              <p className="text-lg font-black text-indigo-400 mt-1">{c2.name}</p>
              <div className="flex justify-center gap-3 mt-1.5 text-xs font-mono">
                <span className="text-zinc-500">Rank: <strong className="text-zinc-300">#{r2.rank}</strong></span>
                <span className="text-zinc-500">Vi: <strong className="text-zinc-300">{fmt(r2.vi)}</strong></span>
              </div>
            </div>
          </div>

          {/* Grouped Bar Chart */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-4 flex flex-col items-center">
            <span className="text-[10px] text-zinc-550 font-bold uppercase tracking-wider mb-3">Grafik Perbandingan Rating Kriteria</span>
            <div className="w-full h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <XAxis dataKey="name" stroke="#52525b" tick={{ fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis stroke="#52525b" tick={{ fontSize: 9, fontFamily: 'monospace' }} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '12px', fontSize: '11px' }}
                    cursor={{ fill: 'rgba(255,255,255,0.01)' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '9px', paddingTop: '5px' }} iconSize={8} iconType="circle" />
                  <Bar dataKey={c1.name} fill="var(--color-cyan-500)" radius={[4, 4, 0, 0]} maxBarSize={25} />
                  <Bar dataKey={c2.name} fill="#8b5cf6" radius={[4, 4, 0, 0]} maxBarSize={25} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Tabel Perbandingan Nilai */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-455">Analisis Selisih Nilai Kriteria</h4>
            <div className="overflow-hidden rounded-xl border border-zinc-900 bg-zinc-950/20 text-xs">
              <div className="grid grid-cols-5 bg-zinc-900/60 p-2.5 text-zinc-400 font-bold border-b border-zinc-900 text-center">
                <span className="col-span-2 text-left">Kriteria</span>
                <span>{c1.name}</span>
                <span>{c2.name}</span>
                <span className="text-right">Unggul</span>
              </div>
              <div className="divide-y divide-zinc-900">
                {comparisonRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-5 p-2.5 items-center hover:bg-zinc-900/10 text-center">
                    <div className="col-span-2 flex items-center gap-1.5 text-left">
                      <span className="font-mono text-[10px] text-cyan-400 font-bold">{row.id}</span>
                      <span className="text-zinc-300 font-semibold">{row.name}</span>
                    </div>
                    <span className="font-mono text-zinc-350">{row.v1}</span>
                    <span className="font-mono text-zinc-350">{row.v2}</span>
                    <span className={`text-right font-bold text-[10px] ${
                      row.diff > 0 ? 'text-cyan-400' : row.diff < 0 ? 'text-indigo-400' : 'text-zinc-500'
                    }`}>
                      {row.diff > 0 
                        ? `+${row.diff} (${c1.name})` 
                        : row.diff < 0 
                        ? `+${Math.abs(row.diff)} (${c2.name})` 
                        : 'Seri'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-zinc-950 border-t border-zinc-900 flex justify-end">
          <button 
            onClick={onClose}
            className="px-4.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 hover:border-zinc-700 text-xs font-semibold btn-tactile cursor-pointer"
          >
            Tutup Perbandingan
          </button>
        </div>

      </div>
    </div>
  );
}
