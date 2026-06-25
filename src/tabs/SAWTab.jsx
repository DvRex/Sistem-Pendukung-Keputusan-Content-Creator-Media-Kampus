import { useState } from 'react';
import { 
  Layers, 
  Trash2, 
  Plus, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  AlertTriangle,
  Scale,
  Award,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { fmt, fmtShort } from '../utils';

export default function SAWTab({
  criteria, alternatives, weights, columnExtremes,
  sawNormalized, sawWeighted, viValues, ranking, isConsistent, validationErrors,
  onAddAlternative, onDeleteAlternative, onAlternativeNameChange, onAlternativeValueChange, onReset
}) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="space-y-8 animate-fadeIn">
      <SectionTitle icon={Layers} title="Simple Additive Weighting (SAW)" subtitle="Input data alternatif dan lihat proses kalkulasi langkah demi langkah" />

      {/* Validation Errors */}
      {validationErrors.length > 0 && (
        <div className="p-4 rounded-xl bg-rose-955/10 border border-rose-800/35 flex gap-3 text-rose-455 transition-colors">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-black text-sm uppercase tracking-wide">Validasi Input Diperlukan</p>
            <ul className="text-zinc-400 text-xs mt-1.5 space-y-1.5 list-disc list-inside">
              {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
            </ul>
          </div>
        </div>
      )}

      {/* BAGIAN A — Input Alternatif */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">A</span>
            Data Alternatif & Nilai Kriteria
          </h3>
          <span className="text-xs text-zinc-555 font-bold uppercase tracking-wider">Batas: 2 - 10 alternatif</span>
        </div>
        
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Masukkan nama content creator (alternatif) dan nilainya untuk masing-masing kriteria menggunakan skala nilai 1-100.
        </p>

        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-sm" id="tabel-alternatif">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                <th className="px-3 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-16">No</th>
                <th className="px-3 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 min-w-[180px]">Nama Alternatif (Kandidat)</th>
                {criteria.map((c, i) => (
                  <th key={i} className="px-3 py-3 text-center font-bold min-w-[95px]" title={c.name}>
                    <div className="flex flex-col items-center">
                      <span className="text-cyan-400 font-mono text-xs font-bold">{c.id}</span>
                      <span className="text-[9px] text-zinc-550 font-bold uppercase tracking-wider mt-0.5 truncate max-w-[80px]">{c.name}</span>
                    </div>
                  </th>
                ))}
                <th className="px-3 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-24">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {alternatives.map((alt, i) => (
                <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                  <td className="px-3 py-3.5 text-zinc-555 font-mono text-xs">{i + 1}</td>
                  <td className="px-3 py-3.5">
                    <input
                      type="text"
                      value={alt.name}
                      onChange={(e) => onAlternativeNameChange(i, e.target.value)}
                      className="bg-zinc-900/40 border border-zinc-850 rounded-xl px-3.5 py-1.5 text-zinc-200 w-full focus:outline-none focus:border-cyan-500 transition-all text-sm font-semibold"
                    />
                  </td>
                  {criteria.map((_, j) => (
                    <td key={j} className="px-2 py-3.5">
                      <input
                        type="number"
                        min="1"
                        max="100"
                        value={alt.values[j] ?? ''}
                        onChange={(e) => onAlternativeValueChange(i, j, e.target.value)}
                        className="bg-zinc-900/40 border border-zinc-850 rounded-xl px-2 py-1.5 text-zinc-200 w-full text-center focus:outline-none focus:border-cyan-500 transition-all text-sm font-bold font-mono [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </td>
                  ))}
                  <td className="px-3 py-3.5 text-center">
                    <button
                      onClick={() => onDeleteAlternative(i)}
                      disabled={alternatives.length <= 2}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 disabled:opacity-20 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center btn-tactile cursor-pointer"
                      title={alternatives.length <= 2 ? 'Minimal 2 alternatif' : 'Hapus alternatif'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex gap-3 mt-5 flex-wrap">
          <button
            id="btn-tambah-alternatif"
            onClick={onAddAlternative}
            disabled={alternatives.length >= 10}
            className="px-4.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-850 hover:border-zinc-700 hover:text-white text-zinc-350 font-bold text-xs flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-25 disabled:cursor-not-allowed transition-all btn-tactile cursor-pointer"
          >
            <Plus className="w-4 h-4 text-cyan-400" />
            Tambah Alternatif {alternatives.length >= 10 && '(Maksimum 10)'}
          </button>
          
          <button
            id="btn-reset"
            onClick={onReset}
            className="px-4.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-900 hover:border-zinc-800 text-zinc-500 hover:text-zinc-355 font-bold text-xs flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all btn-tactile cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-zinc-555" />
            Reset ke Default
          </button>
        </div>
      </Card>

      {/* BAGIAN B — Proses Kalkulasi SAW */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-zinc-900 pb-4">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">B</span>
            Proses Kalkulasi SAW
          </h3>
          <button
            onClick={() => setShowDetails(prev => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center gap-2 btn-tactile cursor-pointer
              ${showDetails
                ? 'bg-cyan-950/20 border-cyan-800 text-cyan-400'
                : 'bg-zinc-900 border-zinc-805 text-zinc-400 hover:text-zinc-200'
              }`}
          >
            {showDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showDetails ? 'Sembunyikan Detail Rumus' : 'Tampilkan Detail Rumus'}
          </button>
        </div>

        {/* Bobot dari AHP */}
        <div className="mb-8 bg-zinc-950/20 p-4 rounded-xl border border-zinc-900">
          <div className="flex items-center gap-2 mb-3">
            <Scale className="w-4.5 h-4.5 text-cyan-400" />
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">1. Bobot Kriteria (Diperoleh dari AHP)</h4>
          </div>
          
          <div className="flex flex-wrap gap-2.5">
            {criteria.map((c, i) => (
              <div key={i} className="px-3.5 py-2 rounded-xl bg-zinc-900/50 border border-zinc-850 flex items-baseline gap-2">
                <span className="text-[9px] font-mono font-bold text-zinc-550 uppercase">{c.id}</span>
                <span className="text-cyan-400 font-mono text-sm font-extrabold">{fmt(weights[i])}</span>
              </div>
            ))}
          </div>
          {!isConsistent && (
            <p className="text-rose-455 text-[11px] mt-3 font-semibold flex items-center gap-1.5 animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              Perhatian: Bobot AHP belum konsisten. Disarankan menyesuaikan matriks perbandingan berpasangan AHP.
            </p>
          )}
        </div>

        {/* Matriks Keputusan Awal */}
        <div className="mb-8">
          <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500 mb-2.5">2. Matriks Keputusan Awal</h4>
          
          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-matriks-keputusan">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-4 py-2.5 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Alternatif</th>
                  {criteria.map((c, i) => (
                    <th key={i} className="px-4 py-2.5 text-center font-semibold">
                      <span className="text-cyan-400 font-mono font-bold">{c.id}</span>
                      <span className="block text-[8px] text-zinc-550 font-bold uppercase mt-0.5">({c.type})</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {alternatives.map((alt, i) => (
                  <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-4 py-3 font-bold text-zinc-300">{alt.name}</td>
                    {alt.values.map((v, j) => (
                      <td key={j} className="px-4 py-3 text-center font-mono text-zinc-400 font-bold">{v}</td>
                    ))}
                  </tr>
                ))}
                <tr className="bg-zinc-900/30 border-t border-zinc-900 font-bold">
                  <td className="px-4 py-2.5 text-zinc-555 uppercase text-[9px] tracking-wider">Ekstrim Kolom</td>
                  {columnExtremes.map((ext, j) => (
                    <td key={j} className="px-4 py-2.5 text-center font-mono text-cyan-455">
                      {criteria[j]?.type === 'cost' ? `min=${ext.min}` : `max=${ext.max}`}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Matriks Normalisasi SAW */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2.5 justify-between">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">3. Matriks Normalisasi (r_ij)</h4>
            <div className="flex gap-3 text-[9px] text-zinc-600 font-mono bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
              <span className="flex items-center gap-1"><ArrowUpRight className="w-3 h-3 text-emerald-500" /> Benefit: r_ij = x_ij / max(x)</span>
              <span className="w-px h-3.5 bg-zinc-850" />
              <span className="flex items-center gap-1"><ArrowDownRight className="w-3 h-3 text-rose-500" /> Cost: r_ij = min(x) / x_ij</span>
            </div>
          </div>
          
          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-normalisasi-saw">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-4 py-2.5 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Alternatif</th>
                  {criteria.map((c, i) => (
                    <th key={i} className="px-4 py-2.5 text-center font-mono text-cyan-400 font-bold">{c.id}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {alternatives.map((alt, i) => (
                  <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-4 py-3 font-bold text-zinc-300">{alt.name}</td>
                    {(sawNormalized[i] || []).map((val, j) => {
                      const baseVal = alt.values[j] ?? 0;
                      const extreme = columnExtremes[j] || { max: 1, min: 1 };
                      const isCost = criteria[j]?.type === 'cost';
                      return (
                        <td key={j} className="px-4 py-3 text-center font-mono">
                          {showDetails ? (
                            <div className="flex flex-col items-center">
                              <span className="text-[9px] text-zinc-550 border-b border-zinc-850/60 pb-0.5">
                                {isCost ? `${extreme.min} / ${baseVal}` : `${baseVal} / ${extreme.max}`}
                              </span>
                              <span className="font-extrabold mt-0.5 text-zinc-200">{fmt(val)}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-355 font-medium">{fmt(val)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Matriks Weighted */}
        <div className="mb-8">
          <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500 mb-2.5">4. Matriks Nilai Terbobot (r_ij × Wi)</h4>
          
          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-weighted">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-4 py-2.5 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Alternatif</th>
                  {criteria.map((c, i) => (
                    <th key={i} className="px-4 py-2.5 text-center font-mono text-cyan-400 font-bold">{c.id}</th>
                  ))}
                  <th className="px-4 py-2.5 text-center font-bold uppercase tracking-wider text-[10px] text-amber-500 font-mono w-28">Skor Preferensi (Vi)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {alternatives.map((alt, i) => (
                  <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-4 py-3 font-bold text-zinc-300">{alt.name}</td>
                    {(sawWeighted[i] || []).map((val, j) => {
                      const normVal = sawNormalized[i]?.[j] || 0;
                      const weightVal = weights[j] || 0;
                      return (
                        <td key={j} className="px-4 py-3 text-center font-mono">
                          {showDetails ? (
                            <div className="flex flex-col items-center">
                              <span className="text-[9px] text-zinc-555 border-b border-zinc-850/60 pb-0.5">
                                {fmt(normVal)} × {fmt(weightVal)}
                              </span>
                              <span className="font-extrabold mt-0.5 text-zinc-200">{fmt(val)}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-355 font-medium">{fmt(val)}</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="px-4 py-3 text-center font-mono font-extrabold text-amber-500 bg-amber-500/[0.02] border-l border-zinc-900">{fmt(viValues[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabel Nilai Preferensi Vi */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2.5">
            <Award className="w-4.5 h-4.5 text-cyan-400" />
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">5. Perangkingan Preferensi Akhir (Vi)</h4>
          </div>
          
          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-preferensi-vi">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-4 py-2.5 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Alternatif (Kandidat)</th>
                  <th className="px-4 py-2.5 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500">Skor Akhir (Vi)</th>
                  <th className="px-4 py-2.5 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-32">Peringkat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {ranking.map((r) => {
                  const colors = [
                    { row: 'bg-amber-500/[0.04]', badge: 'bg-amber-500/20 text-amber-400 border border-amber-500/30' },
                    { row: 'bg-zinc-500/[0.03]', badge: 'bg-zinc-500/20 text-zinc-350 border border-zinc-500/20' },
                    { row: 'bg-amber-700/[0.04]', badge: 'bg-orange-700/20 text-orange-400 border border-orange-700/30' }
                  ];
                  const rankStyle = colors[r.rank - 1] || { row: '', badge: 'bg-zinc-900 text-zinc-550 border border-zinc-850' };
                  
                  return (
                    <tr key={r.id} className={`${rankStyle.row} hover:bg-zinc-900/10 transition-colors`}>
                      <td className="px-4 py-3.5 font-bold text-zinc-200">{r.name}</td>
                      <td className="px-4 py-3.5 text-center font-mono font-bold">
                        {showDetails ? (
                          <div className="flex flex-col items-center">
                            <span className="text-[9px] text-zinc-555 border-b border-zinc-850/60 pb-0.5 max-w-[300px] truncate">
                              {(sawWeighted[r.index] || []).map(v => fmt(v)).join(' + ')}
                            </span>
                            <span className="mt-0.5 text-zinc-200">{fmt(r.vi)}</span>
                          </div>
                        ) : (
                          <span className="text-zinc-200">{fmt(r.vi)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[9px] font-black tracking-wider uppercase ${rankStyle.badge}`}>
                          RANK {r.rank}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Info Teori Rumus SAW */}
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex gap-3 mt-6">
          <BookOpen className="w-5 h-5 text-zinc-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-1.5">Metodologi Simple Additive Weighting (SAW)</h4>
            <div className="text-[11px] text-zinc-500 space-y-1 font-mono leading-relaxed">
              <p>• SAW menjumlahkan rating kinerja terbobot pada setiap alternatif di semua kriteria.</p>
              <p>• Proses ini memastikan nilai kriteria bertipe cost (makin kecil makin baik) dan kriteria bertipe benefit (makin besar makin baik) dinormalisasi ke skala seragam [0, 1] sebelum dilakukan agregasi akhir.</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
