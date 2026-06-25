import { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { 
  Scale, 
  Trash2, 
  Plus, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle,
  Lightbulb,
  Calculator,
  Settings,
  HelpCircle,
  FileSpreadsheet,
  RotateCcw
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { SAATY_OPTIONS, CHART_COLORS } from '../constants';
import { fmt, fmtShort, findClosestSaaty, formatSaatyValue } from '../utils';

export default function AHPTab({
  criteria, ahpMatrix, normalizedMatrix, columnSums, weights,
  lambdaMax, CI, RI, CR, isConsistent, weightsChartData,
  onAddCriteria, onDeleteCriteria, onCriteriaNameChange, onCriteriaTypeChange,
  onMatrixChange, n, showToast, onResetMatrix
}) {
  const [showDetails, setShowDetails] = useState(false);

  // Hitung perbandingan paling tidak konsisten jika matriks belum konsisten
  const worstComparison = useMemo(() => {
    if (isConsistent || !ahpMatrix || ahpMatrix.length < 2) return null;
    let maxInconsistency = -1;
    let worstI = -1;
    let worstJ = -1;

    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a_ij = ahpMatrix[i]?.[j] || 1;
        const w_i = weights[i] || 0;
        const w_j = weights[j] || 0;
        if (w_i > 0 && w_j > 0) {
          const e_ij = a_ij * (w_j / w_i);
          const dev = e_ij + 1 / e_ij;
          if (dev > maxInconsistency) {
            maxInconsistency = dev;
            worstI = i;
            worstJ = j;
          }
        }
      }
    }

    if (worstI !== -1 && worstJ !== -1) {
      const critI = criteria[worstI];
      const critJ = criteria[worstJ];
      const rawRec = weights[worstI] / weights[worstJ];
      const recValue = findClosestSaaty(rawRec);

      return {
        i: worstI,
        j: worstJ,
        critI,
        critJ,
        currentValue: ahpMatrix[worstI][worstJ],
        recValue,
      };
    }
    return null;
  }, [ahpMatrix, criteria, weights, isConsistent, n]);

  // Custom Tooltip untuk Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-recharts-tooltip">
          <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-extrabold text-cyan-400 mt-1">
            Bobot: {fmt(payload[0].value)} ({fmtShort(payload[0].value * 100)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <SectionTitle icon={Scale} title="Analytical Hierarchy Process (AHP)" subtitle="Tentukan bobot prioritas kriteria menggunakan perbandingan berpasangan" />

      {/* BAGIAN A — Input Kriteria */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">A</span>
            Daftar Kriteria
          </h3>
          <span className="text-xs text-zinc-550 font-bold uppercase tracking-wider">Batas: 2 - 7 kriteria</span>
        </div>
        
        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-sm" id="tabel-kriteria">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-16">No</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-24">Kode</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Nama Kriteria</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-48">Tipe Kriteria</th>
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {criteria.map((c, i) => (
                <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                  <td className="px-4 py-3.5 text-zinc-550 font-mono text-xs">{i + 1}</td>
                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 rounded-md bg-zinc-900 border border-zinc-850 text-zinc-400 font-mono text-xs font-bold">{c.id}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <input
                      type="text"
                      value={c.name}
                      onChange={(e) => onCriteriaNameChange(i, e.target.value)}
                      className="bg-zinc-900/40 border border-zinc-850 rounded-xl px-3.5 py-2 text-zinc-200 w-full focus:outline-none focus:border-cyan-500 transition-all text-sm font-semibold"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={c.type}
                      onChange={(e) => onCriteriaTypeChange(i, e.target.value)}
                      className="bg-zinc-900/50 border border-zinc-850 rounded-xl px-3.5 py-2 text-zinc-200 focus:outline-none focus:border-cyan-500 transition-all cursor-pointer text-sm font-bold w-full"
                    >
                      <option value="benefit">Benefit (Makin Besar Makin Baik)</option>
                      <option value="cost">Cost (Makin Kecil Makin Baik)</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-center">
                    <button
                      onClick={() => onDeleteCriteria(i)}
                      disabled={criteria.length <= 2}
                      className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 disabled:opacity-20 disabled:cursor-not-allowed transition-all inline-flex items-center gap-1.5 text-xs font-bold btn-tactile cursor-pointer"
                      title={criteria.length <= 2 ? 'Minimal 2 kriteria' : 'Hapus kriteria'}
                    >
                      <Trash2 className="w-4 h-4" />
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          id="btn-tambah-kriteria"
          onClick={onAddCriteria}
          disabled={criteria.length >= 7}
          className="mt-4 px-4.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white font-bold text-xs flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-25 disabled:cursor-not-allowed transition-all btn-tactile cursor-pointer"
        >
          <Plus className="w-4 h-4 text-cyan-400" />
          Tambah Kriteria {criteria.length >= 7 && '(Maksimum 7)'}
        </button>
      </Card>

      {/* BAGIAN B — Matriks Perbandingan Berpasangan */}
      <Card>
        <h3 className="text-sm font-black mb-3 flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
          <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">B</span>
          Matriks Perbandingan Berpasangan
        </h3>
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Bandingkan tingkat kepentingan relatif antar kriteria menggunakan Skala Saaty (1-9). Perubahan nilai pada koordinat (i,j) otomatis memperbarui nilai kebaliknya di koordinat (j,i).
        </p>
        
        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-sm" id="tabel-matriks-ahp">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                <th className="px-3 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 min-w-[120px]">Kriteria</th>
                {criteria.map((c, i) => (
                  <th key={i} className="px-3 py-3 text-center font-bold min-w-[90px]">
                    <span className="text-cyan-400 font-mono text-xs font-bold">{c.id}</span>
                    <span className="block text-[9px] text-zinc-550 font-semibold truncate max-w-[80px] mx-auto mt-0.5">{c.name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {criteria.map((rowCrit, i) => (
                <tr key={i} className="hover:bg-zinc-900/5 transition-colors">
                  <td className="px-3 py-3.5 font-bold text-zinc-300">
                    <span className="font-mono text-xs text-cyan-400 mr-2">{rowCrit.id}</span>
                    <span className="text-xs font-medium text-zinc-400 hidden sm:inline">{rowCrit.name}</span>
                  </td>
                  {criteria.map((colCrit, j) => (
                    <td key={j} className="px-2 py-3.5 text-center">
                      {i === j ? (
                        <span className="inline-flex items-center justify-center w-full px-2 py-1.5 rounded-lg bg-zinc-950 border border-zinc-900/60 text-zinc-650 text-center font-mono text-xs font-bold select-none">1</span>
                      ) : (
                        <select
                          value={findClosestSaaty(ahpMatrix[i]?.[j] || 1)}
                          onChange={(e) => onMatrixChange(i, j, Number(e.target.value))}
                          className="w-full bg-zinc-900/50 border border-zinc-850 rounded-lg px-2 py-1.5 text-zinc-200 text-center focus:outline-none focus:border-cyan-500 transition-all cursor-pointer text-xs font-bold"
                        >
                          {SAATY_OPTIONS.map(opt => (
                            <option key={opt.label} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            onClick={onResetMatrix}
            className="px-4.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-900 hover:border-zinc-800 text-zinc-500 hover:text-zinc-350 font-bold text-xs flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer btn-tactile"
          >
            <RotateCcw className="w-4 h-4 text-zinc-550" />
            Reset Matriks AHP
          </button>
        </div>
      </Card>

      {/* BAGIAN C — Hasil Kalkulasi AHP */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-zinc-900 pb-4">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">C</span>
            Hasil Kalkulasi AHP
          </h3>
          <button
            onClick={() => setShowDetails(prev => !prev)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center gap-2 btn-tactile cursor-pointer
              ${showDetails
                ? 'bg-cyan-950/20 border-cyan-800 text-cyan-400'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
          >
            {showDetails ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showDetails ? 'Sembunyikan Detail Rumus' : 'Tampilkan Detail Rumus'}
          </button>
        </div>

        {/* Tabel Normalisasi */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2.5">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">1. Matriks Normalisasi</h4>
            <span className="text-[9px] text-zinc-600 font-mono bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900">norm(i,j) = a(i,j) / Σ kolom_j</span>
          </div>
          
          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-normalisasi-ahp">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-3 py-2 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Kriteria</th>
                  {criteria.map((c, i) => (
                    <th key={i} className="px-3 py-2 text-center font-mono text-cyan-400 font-bold">{c.id}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {criteria.map((rowCrit, i) => (
                  <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-3 py-3 font-bold text-zinc-300 font-mono">{rowCrit.id}</td>
                    {normalizedMatrix[i]?.map((val, j) => {
                      const baseVal = ahpMatrix[i]?.[j] || 0;
                      const colSum = columnSums[j] || 1;
                      return (
                        <td key={j} className="px-3 py-3 text-center font-mono">
                          {showDetails ? (
                            <div className="flex flex-col items-center">
                              <span className="text-[9px] text-zinc-500 border-b border-zinc-800/60 pb-0.5">{formatSaatyValue(baseVal)} / {fmtShort(colSum)}</span>
                              <span className="font-bold mt-0.5 text-zinc-350">{fmt(val)}</span>
                            </div>
                          ) : (
                            <span className="text-zinc-300 font-medium">{fmt(val)}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-zinc-900/30 font-bold border-t border-zinc-900">
                  <td className="px-3 py-2.5 text-zinc-400 uppercase text-[9px] tracking-wider">Σ Jumlah Kolom</td>
                  {columnSums.map((s, j) => (
                    <td key={j} className="px-3 py-2.5 text-center font-mono text-cyan-450">{fmt(s)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Tabel Bobot */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2.5">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">2. Priority Vector (Bobot Kriteria)</h4>
            <span className="text-[9px] text-zinc-600 font-mono bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900">Wi = (Σ baris_i) / n</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
            <table className="w-full text-xs" id="tabel-bobot-ahp">
              <thead>
                <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                  <th className="px-4 py-2.5 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Nama Kriteria</th>
                  <th className="px-4 py-2.5 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-1/3">Bobot Prioritas (Wi)</th>
                  <th className="px-4 py-2.5 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-1/3">Visualisasi Presentase</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900">
                {criteria.map((c, i) => (
                  <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-zinc-300">
                      <span className="font-mono text-cyan-400 mr-2">{c.id}</span>
                      <span className="text-xs font-semibold">{c.name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono font-bold">
                      {showDetails ? (
                        <div className="flex flex-col items-center">
                          <span className="text-[9px] text-zinc-555 border-b border-zinc-800/60 pb-0.5 max-w-[250px] truncate">
                            ({normalizedMatrix[i]?.map(v => fmt(v)).join(' + ')})
                          </span>
                          <span className="mt-0.5 text-cyan-455">{fmt(weights[i])}</span>
                        </div>
                      ) : (
                        <span className="text-cyan-455">{fmt(weights[i])}</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-full max-w-[120px] h-1.5 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-full transition-all duration-500"
                            style={{ width: `${(weights[i] || 0) * 100}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] font-bold text-zinc-450">{fmtShort((weights[i] || 0) * 100)}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Uji Konsistensi */}
        <div className="mb-8">
          <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500 mb-3">3. Pengujian Konsistensi Matriks</h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900">
              <p className="text-zinc-550 text-[9px] font-bold uppercase tracking-wider">Eigenvalue (λmax)</p>
              <p className="text-2xl font-black font-mono text-zinc-350 mt-1">{fmt(lambdaMax)}</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900">
              <p className="text-zinc-550 text-[9px] font-bold uppercase tracking-wider">Consistency Index (CI)</p>
              <p className="text-2xl font-black font-mono text-zinc-350 mt-1">{fmt(CI)}</p>
            </div>
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900">
              <p className="text-zinc-550 text-[9px] font-bold uppercase tracking-wider">Random Index (RI)</p>
              <p className="text-2xl font-black font-mono text-zinc-355 mt-1">{fmt(RI)}</p>
            </div>
            <div className={`p-4 rounded-xl border transition-colors ${
              isConsistent 
                ? 'bg-emerald-950/10 border-emerald-800/30' 
                : 'bg-rose-950/10 border-rose-800/30'
            }`}>
              <p className="text-zinc-550 text-[9px] font-bold uppercase tracking-wider">Consistency Ratio (CR)</p>
              <p className={`text-2xl font-black font-mono mt-1 ${isConsistent ? 'text-emerald-400' : 'text-rose-455'}`}>{fmt(CR)}</p>
            </div>
          </div>

          <div className={`mt-4 p-4 rounded-xl border flex items-start sm:items-center gap-3 transition-colors ${
            isConsistent
              ? 'bg-emerald-950/20 border-emerald-800/35 text-emerald-400'
              : 'bg-rose-950/20 border-rose-800/35 text-rose-455'
          }`}>
            <span className="shrink-0 mt-0.5 sm:mt-0">
              {isConsistent ? <ShieldCheck className="w-5 h-5 text-emerald-400" /> : <AlertTriangle className="w-5 h-5 text-rose-455" />}
            </span>
            <div>
              <p className="font-black text-xs sm:text-sm uppercase tracking-wide">
                Matriks {isConsistent ? 'Konsisten' : 'Tidak Konsisten'}
              </p>
              <p className="text-zinc-450 text-xs mt-1 leading-relaxed">
                Nilai Consistency Ratio (CR) bernilai <strong className="font-mono">{fmt(CR)}</strong> (yaitu {isConsistent ? 'kurang dari' : 'lebih dari atau sama dengan'} batas maksimal 0.10). 
                {isConsistent 
                  ? ' Data perbandingan berpasangan sah untuk dilanjutkan ke perhitungan SAW.' 
                  : ' Harap menyesuaikan nilai perbandingan Anda agar memenuhi aspek konsistensi akademis.'}
              </p>
            </div>
          </div>

          {/* Consistency Recommendation Assistant */}
          {!isConsistent && worstComparison && (
            <div className="mt-4 p-5 rounded-2xl bg-zinc-900/20 border border-zinc-850 animate-fadeIn relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 blur-2xl rounded-full" />
              <div className="flex items-start gap-3 relative">
                <Lightbulb className="w-5 h-5 text-cyan-400 mt-0.5 shrink-0 animate-pulse" />
                <div className="space-y-3 flex-1">
                  <div>
                    <h5 className="font-black text-xs uppercase tracking-wider text-cyan-400">Asisten Perbaikan Konsistensi</h5>
                    <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                      Penyimpangan konsistensi terbesar ditemukan pada perbandingan antara{' '}
                      <span className="font-bold text-zinc-200">{worstComparison.critI.id} ({worstComparison.critI.name})</span>{' '}
                      dan{' '}
                      <span className="font-bold text-zinc-200">{worstComparison.critJ.id} ({worstComparison.critJ.name})</span>.
                    </p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950/80 p-3.5 rounded-xl border border-zinc-900 text-xs">
                    <div className="flex items-center gap-4 flex-wrap">
                      <div>
                        <span className="text-zinc-550 block text-[9px] font-bold uppercase">Nilai Sekarang</span>
                        <span className="font-mono font-extrabold text-rose-400">{formatSaatyValue(worstComparison.currentValue)}</span>
                      </div>
                      <div className="w-px h-6 bg-zinc-850" />
                      <div>
                        <span className="text-zinc-550 block text-[9px] font-bold uppercase">Rekomendasi</span>
                        <span className="font-mono font-extrabold text-emerald-400">{formatSaatyValue(worstComparison.recValue)}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        onMatrixChange(worstComparison.i, worstComparison.j, worstComparison.recValue);
                        if (showToast) showToast('Rekomendasi konsistensi matriks berhasil diterapkan!');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-black text-xs shadow-md transition-all active:scale-[0.97] shrink-0 cursor-pointer btn-tactile shadow-cyan-500/10"
                    >
                      Terapkan Rekomendasi
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Bar Chart Bobot */}
        <div className="mb-8">
          <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500 mb-4">4. Visualisasi Grafik Bobot Kriteria</h4>
          <div className="h-60 w-full bg-zinc-950/20 p-4 rounded-xl border border-zinc-900">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weightsChartData} layout="vertical" margin={{ left: 10, right: 30 }}>
                <XAxis type="number" stroke="#3f3f46" tick={{ fontSize: 9, fontFamily: 'monospace' }} />
                <YAxis type="category" dataKey="name" stroke="#3f3f46" tick={{ fontSize: 10, fontWeight: 'bold' }} width={110} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="bobot" radius={[0, 6, 6, 0]} maxBarSize={20}>
                  {weightsChartData.map((entry, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rumus AHP */}
        <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-900 flex gap-3">
          <Calculator className="w-5 h-5 text-zinc-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-xs text-zinc-400 uppercase tracking-wider mb-1.5">Penjelasan Formula Matematika</h4>
            <div className="text-[11px] text-zinc-500 space-y-1 font-mono leading-relaxed">
              <p>• Matriks Normalisasi: <code className="text-zinc-400">norm(i,j) = a(i,j) / Σ_j a(i,j)</code></p>
              <p>• Priority Vector / Bobot: <code className="text-zinc-400">Wi = (1/n) * Σ_j norm(i,j)</code></p>
              <p>• Weighted Sum Vector: <code className="text-zinc-400">WS(i) = Σ_j [a(i,j) * Wj]</code></p>
              <p>• Eigenvalue Maksimal: <code className="text-zinc-400">λmax = (1/n) * Σ_i [WS(i) / Wi]</code></p>
              <p>• Indeks Konsistensi: <code className="text-zinc-400">CI = (λmax - n) / (n - 1)</code></p>
              <p>• Rasio Konsistensi: <code className="text-zinc-400">CR = CI / RI</code></p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
