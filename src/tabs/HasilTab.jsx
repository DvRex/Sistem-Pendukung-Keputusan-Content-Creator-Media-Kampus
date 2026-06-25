import { useState, useMemo, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell, 
  RadarChart, 
  Radar, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Legend 
} from 'recharts';
import { 
  Trophy, 
  Filter, 
  FileText, 
  FileSpreadsheet, 
  FileDown, 
  CheckCircle2, 
  AlertTriangle,
  FileCode,
  BookOpen,
  PieChart,
  ShieldCheck,
  TrendingUp,
  Download
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { RANK_COLORS, RADAR_COLORS } from '../constants';
import { fmt, fmtShort } from '../utils';
import { exportToPDF, exportToExcel, exportToCSV } from '../exportUtils';

export default function HasilTab({
  ranking, criteria, alternatives, viChartData, radarData, isConsistent, CR, weights,
  ahpMatrix, normalizedMatrix, columnSums, lambdaMax, CI, RI,
  columnExtremes, sawNormalized, sawWeighted, viValues,
  onInspectCandidate, showToast
}) {
  const [visibleAlts, setVisibleAlts] = useState([]);

  // Sinkronisasi jika alternatif berubah (misal ditambah/dihapus)
  useEffect(() => {
    setVisibleAlts(alternatives.map(a => a.name));
  }, [alternatives]);

  // Filter data grafik
  const filteredViChartData = useMemo(() => {
    return viChartData.filter(d => visibleAlts.includes(d.name));
  }, [viChartData, visibleAlts]);

  const filteredRadarData = useMemo(() => {
    return radarData.map(d => {
      const newEntry = { criteria: d.criteria };
      alternatives.forEach(alt => {
        if (visibleAlts.includes(alt.name)) {
          newEntry[alt.name] = d[alt.name];
        }
      });
      return newEntry;
    });
  }, [radarData, alternatives, visibleAlts]);

  // Data export yang akan dikirim ke semua fungsi export
  const exportData = {
    criteria, alternatives, ahpMatrix, normalizedMatrix,
    columnSums, weights, lambdaMax, CI, RI, CR, isConsistent,
    columnExtremes, sawNormalized, sawWeighted, viValues, ranking
  };

  const [exportStatus, setExportStatus] = useState(null);

  const handleExport = (type) => {
    try {
      setExportStatus({ type, status: 'loading' });
      if (type === 'pdf') exportToPDF(exportData);
      else if (type === 'excel') exportToExcel(exportData);
      else if (type === 'csv') exportToCSV(exportData);
      setExportStatus({ type, status: 'success' });
      if (showToast) showToast(`Laporan ${type.toUpperCase()} berhasil diekspor & diunduh!`, 'success');
      setTimeout(() => setExportStatus(null), 3000);
    } catch (err) {
      console.error('Export error:', err);
      setExportStatus({ type, status: 'error' });
      if (showToast) showToast(`Gagal mengekspor laporan ${type.toUpperCase()}`, 'error');
      setTimeout(() => setExportStatus(null), 4000);
    }
  };

  // Custom Tooltip untuk Bar Chart
  const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-recharts-tooltip">
          <p className="text-[10px] font-bold text-zinc-555 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-extrabold text-cyan-400 mt-1">
            Skor Vi: {fmt(payload[0].value)}
          </p>
          <p className="text-[10px] text-zinc-500 font-medium">Rank {payload[0].payload.rank}</p>
        </div>
      );
    }
    return null;
  };

  // Custom Tooltip untuk Radar Chart
  const CustomRadarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-recharts-tooltip">
          <p className="text-[10px] font-bold text-zinc-555 uppercase tracking-wider">{label}</p>
          <div className="mt-1.5 space-y-1">
            {payload.map((item, idx) => (
              <p key={idx} className="text-xs font-semibold" style={{ color: item.color || '#22d3ee' }}>
                {item.name}: <span className="font-extrabold font-mono">{item.value}</span>
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <SectionTitle icon={Trophy} title="Hasil Akhir & Ranking" subtitle="Peringkat content creator berdasarkan analisis gabungan AHP-SAW" />

      {!isConsistent && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-800/45 text-rose-450 flex gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-extrabold text-sm uppercase tracking-wide">Perhatian: Matriks AHP Belum Konsisten</p>
            <p className="text-zinc-400 text-xs mt-1.5 leading-relaxed">
              Nilai CR = <strong className="font-mono">{fmt(CR)}</strong> (melebihi batas maksimal 0.10). Hasil ranking mungkin tidak valid secara teoritis. Silakan lakukan penyesuaian bobot pada tab AHP.
            </p>
          </div>
        </div>
      )}

      {/* Tabel Ranking */}
      <Card>
        <div className="flex items-center justify-between mb-5 border-b border-zinc-900 pb-3">
          <h3 className="text-base font-bold flex items-center gap-2 text-zinc-200">
            Tabel Peringkat Kandidat
          </h3>
          <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Metode SAW & AHP</span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-zinc-850/80 bg-zinc-950/20">
          <table className="w-full text-sm" id="tabel-ranking">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-850/80">
                <th className="px-4 py-3 text-center font-semibold w-20">Rank</th>
                <th className="px-4 py-3 text-left font-semibold">Nama Alternatif (Kandidat)</th>
                <th className="px-4 py-3 text-center font-semibold w-32">Skor Akhir (Vi)</th>
                <th className="px-4 py-3 text-left font-semibold min-w-[200px]">Skor Relatif</th>
                <th className="px-4 py-3 text-center font-semibold w-36">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {ranking.map((r) => {
                const maxVi = ranking[0]?.vi || 1;
                const pct = (r.vi / maxVi) * 100;
                
                const colors = [
                  { row: 'bg-amber-500/[0.03] hover:bg-amber-500/[0.05]', badge: 'bg-amber-500/10 text-amber-500 border border-amber-500/20', bar: 'from-amber-400 to-yellow-500', rankBg: 'bg-amber-500 text-zinc-950 shadow-md shadow-amber-500/10' },
                  { row: 'bg-zinc-500/[0.02] hover:bg-zinc-500/[0.04]', badge: 'bg-zinc-500/10 text-zinc-300 border border-zinc-500/20', bar: 'from-zinc-400 to-zinc-500', rankBg: 'bg-zinc-500 text-zinc-950 shadow-md shadow-zinc-500/5' },
                  { row: 'bg-orange-700/[0.03] hover:bg-orange-700/[0.05]', badge: 'bg-orange-600/10 text-orange-400 border border-orange-600/20', bar: 'from-orange-550 to-orange-600', rankBg: 'bg-orange-600 text-zinc-950 shadow-md shadow-orange-600/5' }
                ];
                const rankStyle = colors[r.rank - 1] || { 
                  row: 'hover:bg-zinc-900/10', 
                  badge: 'bg-zinc-900 text-zinc-550 border border-zinc-850', 
                  bar: 'from-cyan-500 to-cyan-600',
                  rankBg: 'bg-zinc-850 text-zinc-450' 
                };

                return (
                  <tr 
                     key={r.id} 
                     onClick={() => onInspectCandidate(r)}
                     className={`${rankStyle.row} transition-all cursor-pointer`}
                     title="Klik untuk melihat analisis profil"
                   >
                    <td className="px-4 py-3.5 text-center">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full font-black text-xs ${rankStyle.rankBg}`}>
                        {r.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-zinc-200 text-sm sm:text-base">{r.name}</td>
                    <td className="px-4 py-3.5 text-center font-mono font-bold text-sm sm:text-base text-zinc-200">{fmt(r.vi)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${rankStyle.bar} transition-all duration-700`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-zinc-500 w-10 text-right font-mono font-bold">{fmtShort(pct)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase ${rankStyle.badge}`}>
                        {r.rank === 1 ? 'Terbaik' : r.rank === 2 ? 'Peringkat 2' : r.rank === 3 ? 'Peringkat 3' : `Kandidat`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Panel Filter Alternatif */}
      <Card className="no-print animate-fadeIn">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-450 mb-2 flex items-center gap-2">
          <Filter className="w-4 h-4 text-cyan-400" />
          Filter Tampilan Grafik
        </h3>
        <p className="text-[11px] text-zinc-550 mb-4">Pilih kandidat yang ingin disertakan dalam grafik komparatif di bawah ini:</p>
        <div className="flex flex-wrap gap-2.5">
          {alternatives.map((alt, idx) => {
            const isChecked = visibleAlts.includes(alt.name);
            const color = RADAR_COLORS[idx % RADAR_COLORS.length];
            return (
              <label
                key={alt.id}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all select-none btn-tactile
                  ${isChecked
                    ? 'bg-zinc-900 border-zinc-750 text-zinc-200'
                    : 'bg-zinc-950/20 border-zinc-900/60 text-zinc-500 hover:text-zinc-400'
                  }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {
                    setVisibleAlts(prev => {
                      if (isChecked && prev.length <= 1) return prev; // Minimal 1 harus aktif
                      return isChecked
                        ? prev.filter(name => name !== alt.name)
                        : [...prev, alt.name];
                    });
                  }}
                  className="hidden"
                />
                <span
                  className="w-2.5 h-2.5 rounded-full inline-block shrink-0 transition-all duration-200"
                  style={{
                    backgroundColor: isChecked ? color : '#27272a',
                    transform: isChecked ? 'scale(1.2)' : 'scale(1)'
                  }}
                />
                <span>{alt.name}</span>
              </label>
            );
          })}
        </div>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart Vi */}
        <Card>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4.5 h-4.5 text-cyan-400" />
            Grafik Preferensi (Vi)
          </h3>
          <div className="h-72 w-full bg-zinc-950/20 p-4 rounded-xl border border-zinc-900">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredViChartData} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}>
                <XAxis dataKey="name" stroke="#3f3f46" tick={{ fontSize: 9, fontWeight: 'bold' }} />
                <YAxis stroke="#3f3f46" tick={{ fontSize: 9, fontFamily: 'monospace' }} />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="vi" radius={[6, 6, 0, 0]} maxBarSize={45}>
                  {filteredViChartData.map((entry, index) => (
                    <Cell
                      key={index}
                      fill={RANK_COLORS[entry.rank - 1 % RANK_COLORS.length] || RANK_COLORS[index % RANK_COLORS.length]}
                      fillOpacity={entry.rank === 1 ? 1 : 0.75}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Radar Chart */}
        <Card>
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-4 flex items-center gap-2">
            <PieChart className="w-4.5 h-4.5 text-cyan-400" />
            Analisis Radar Nilai Kriteria
          </h3>
          <div className="h-72 w-full bg-zinc-950/20 p-4 rounded-xl border border-zinc-900">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={filteredRadarData}>
                <PolarGrid stroke="#27272a" />
                <PolarAngleAxis dataKey="criteria" tick={{ fill: '#71717a', fontSize: 9, fontWeight: 'bold' }} />
                <PolarRadiusAxis tick={{ fill: '#3f3f46', fontSize: 8, fontFamily: 'monospace' }} angle={30} />
                {alternatives.map((alt, i) => {
                  if (!visibleAlts.includes(alt.name)) return null;
                  return (
                    <Radar
                      key={alt.id}
                      name={alt.name}
                      dataKey={alt.name}
                      stroke={RADAR_COLORS[i % RADAR_COLORS.length]}
                      fill={RADAR_COLORS[i % RADAR_COLORS.length]}
                      fillOpacity={0.06}
                      strokeWidth={1.5}
                    />
                  );
                })}
                <Tooltip content={<CustomRadarTooltip />} />
                <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '10px' }} iconSize={8} iconType="circle" />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Kesimpulan */}
      {ranking.length >= 3 && (
        <Card glow>
          <h3 className="text-sm font-black uppercase tracking-wider text-zinc-200 mb-3.5">Kesimpulan Analisis</h3>
          <div className="p-5 rounded-xl bg-cyan-950/10 border border-cyan-900/30 text-zinc-300">
            <p className="leading-relaxed text-sm">
              Berdasarkan hasil kalkulasi, alternatif <strong className="text-amber-400 font-extrabold text-base">{ranking[0].name}</strong> dinobatkan sebagai kandidat terbaik dengan nilai preferensi akhir sebesar <strong className="text-amber-400 font-mono text-base">{fmt(ranking[0].vi)}</strong>. 
              Peringkat kedua diraih oleh <strong className="text-zinc-250 font-bold">{ranking[1].name}</strong> dengan nilai preferensi <strong className="font-mono">{fmt(ranking[1].vi)}</strong>, dan peringkat ketiga ditempati oleh <strong className="text-orange-400 font-bold">{ranking[2].name}</strong> dengan nilai preferensi <strong className="font-mono">{fmt(ranking[2].vi)}</strong>.
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs font-semibold text-zinc-550">
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl">
              <span className="text-[10px] text-zinc-650 block uppercase">Status Konsistensi AHP</span>
              <span className="flex items-center gap-1.5 mt-1 text-zinc-350">
                {isConsistent ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> : <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />}
                CR = {fmt(CR)} ({isConsistent ? 'Konsisten secara akademis' : 'Perlu penyesuaian bobot'})
              </span>
            </div>
            <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl">
              <span className="text-[10px] text-zinc-655 block uppercase">Total Alternatif & Kriteria</span>
              <span className="block mt-1 text-zinc-350">
                {alternatives.length} Alternatif diukur menggunakan {criteria.length} Kriteria evaluasi
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Export Panel */}
      <Card>
        <div className="flex items-center gap-3 mb-2">
          <Download className="w-4.5 h-4.5 text-cyan-400" />
          <h3 className="text-sm font-black uppercase tracking-wider text-zinc-200">Ekspor Laporan Keputusan</h3>
        </div>
        <p className="text-zinc-500 text-xs mb-5 max-w-xl">
          Unduh dokumen perhitungan lengkap untuk keperluan dokumentasi, pelaporan, atau integrasi data lebih lanjut.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* PDF */}
          <button
            id="btn-export-pdf"
            onClick={() => handleExport('pdf')}
            disabled={exportStatus?.type === 'pdf' && exportStatus?.status === 'loading'}
            className="group flex items-center gap-3.5 p-4 rounded-xl bg-zinc-900/20 border border-zinc-850 hover:border-red-900/60 hover:bg-red-950/5 transition-all duration-205 active:scale-[0.98] disabled:opacity-50 text-left cursor-pointer btn-tactile"
          >
            <div className="w-10 h-10 rounded-xl bg-red-950/20 border border-red-900/40 flex items-center justify-center text-red-400 group-hover:scale-105 transition-transform shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-xs text-zinc-200 group-hover:text-red-400 transition-colors uppercase">Laporan PDF</p>
              <p className="text-[10px] text-zinc-550 mt-0.5 leading-tight">Dokumen formal & layout cetak</p>
            </div>
          </button>

          {/* Excel */}
          <button
            id="btn-export-excel"
            onClick={() => handleExport('excel')}
            disabled={exportStatus?.type === 'excel' && exportStatus?.status === 'loading'}
            className="group flex items-center gap-3.5 p-4 rounded-xl bg-zinc-900/20 border border-zinc-850 hover:border-emerald-900/60 hover:bg-emerald-950/5 transition-all duration-205 active:scale-[0.98] disabled:opacity-50 text-left cursor-pointer btn-tactile"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-950/20 border border-emerald-900/40 flex items-center justify-center text-emerald-450 group-hover:scale-105 transition-transform shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-xs text-zinc-200 group-hover:text-emerald-450 transition-colors uppercase">Spreadsheet Excel</p>
              <p className="text-[10px] text-zinc-550 mt-0.5 leading-tight">Data mentah tabular multi-sheet</p>
            </div>
          </button>

          {/* CSV */}
          <button
            id="btn-export-csv"
            onClick={() => handleExport('csv')}
            disabled={exportStatus?.type === 'csv' && exportStatus?.status === 'loading'}
            className="group flex items-center gap-3.5 p-4 rounded-xl bg-zinc-900/20 border border-zinc-850 hover:border-blue-900/60 hover:bg-blue-955/5 transition-all duration-205 active:scale-[0.98] disabled:opacity-50 text-left cursor-pointer btn-tactile"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-950/20 border border-blue-900/40 flex items-center justify-center text-blue-400 group-hover:scale-105 transition-transform shrink-0">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-xs text-zinc-200 group-hover:text-blue-450 transition-colors uppercase">Berkas CSV</p>
              <p className="text-[10px] text-zinc-550 mt-0.5 leading-tight">Format komparatif ringkas</p>
            </div>
          </button>
        </div>

        {/* Status feedback */}
        {exportStatus?.status === 'success' && (
          <div className="mt-4 p-3 rounded-xl bg-emerald-950/10 border border-emerald-800/45 text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4" />
            File berhasil diekspor dan diunduh!
          </div>
        )}
        {exportStatus?.status === 'error' && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/10 border border-rose-800/45 text-rose-400 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
            <AlertTriangle className="w-4 h-4" />
            Gagal mengekspor data. Harap periksa konsol browser Anda.
          </div>
        )}
      </Card>
    </div>
  );
}
