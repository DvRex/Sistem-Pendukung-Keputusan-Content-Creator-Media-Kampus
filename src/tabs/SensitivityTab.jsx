import { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  LineChart as LineChartIcon,
  Lightbulb, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle,
  Layers,
  HelpCircle,
  TrendingUp,
  Sliders
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { RADAR_COLORS } from '../constants';
import { fmt } from '../utils';

export default function SensitivityTab({ criteria, alternatives, weights, sawNormalized, ranking }) {
  // State: kriteria yang sedang dianalisis di line chart
  const [selectedCriterion, setSelectedCriterion] = useState(0);

  // State: bobot custom dari slider (inisialisasi dari bobot AHP)
  const [customWeights, setCustomWeights] = useState(weights.map(w => w));

  // Sync custom weights ketika bobot AHP berubah (misal user ubah matriks)
  useEffect(() => {
    setCustomWeights(weights.map(w => w));
  }, [weights]);

  // Handler slider: saat satu bobot diubah, sisanya di-redistribute proporsional
  const handleWeightSlider = useCallback((index, newVal) => {
    setCustomWeights(prev => {
      const updated = [...prev];
      const oldVal = updated[index];
      const remaining = 1 - oldVal; // total bobot lain sebelumnya
      const newRemaining = 1 - newVal;

      updated[index] = newVal;

      // Redistribute bobot lain secara proporsional
      if (remaining > 0.0001) {
        for (let i = 0; i < updated.length; i++) {
          if (i !== index) {
            updated[i] = (prev[i] / remaining) * newRemaining;
          }
        }
      } else {
        // Edge case: semua bobot lain = 0, distribusi rata
        const equalShare = newRemaining / (updated.length - 1);
        for (let i = 0; i < updated.length; i++) {
          if (i !== index) updated[i] = equalShare;
        }
      }

      return updated;
    });
  }, []);

  // Reset slider ke bobot AHP asli
  const resetWeights = useCallback(() => {
    setCustomWeights(weights.map(w => w));
  }, [weights]);

  // Hitung Vi dengan custom weights
  const customVi = useMemo(() => {
    return alternatives.map((alt, i) => {
      return sawNormalized[i]?.reduce((sum, rij, j) => sum + rij * (customWeights[j] || 0), 0) || 0;
    });
  }, [alternatives, sawNormalized, customWeights]);

  // Ranking dengan custom weights
  const customRanking = useMemo(() => {
    return alternatives
      .map((alt, i) => ({ ...alt, vi: customVi[i], index: i }))
      .sort((a, b) => b.vi - a.vi)
      .map((item, rank) => ({ ...item, rank: rank + 1 }));
  }, [alternatives, customVi]);

  // Cek apakah ranking berubah dari aslinya
  const rankingChanged = useMemo(() => {
    if (customRanking.length !== ranking.length) return true;
    return customRanking.some((cr) => {
      const original = ranking.find(r => r.id === cr.id);
      return original && original.rank !== cr.rank;
    });
  }, [customRanking, ranking]);

  // ---- LINE CHART DATA ----
  // Untuk kriteria terpilih, variasikan bobotnya dari 0 → 1 (step 0.02)
  // Bobot lain di-redistribute proporsional dari bobot AHP asli
  const sensitivityLineData = useMemo(() => {
    const cIdx = selectedCriterion;
    const otherWeightsSum = weights.reduce((s, w, i) => (i !== cIdx ? s + w : s), 0);
    const steps = [];

    for (let w = 0; w <= 1.001; w += 0.02) {
      const clampedW = Math.min(w, 1);
      const point = { weight: Math.round(clampedW * 100) };

      // Buat vektor bobot sementara
      const tempWeights = weights.map((origW, i) => {
        if (i === cIdx) return clampedW;
        if (otherWeightsSum > 0.0001) return origW / otherWeightsSum * (1 - clampedW);
        return (1 - clampedW) / (weights.length - 1);
      });

      // Hitung Vi untuk tiap alternatif
      alternatives.forEach((alt, aIdx) => {
        const vi = sawNormalized[aIdx]?.reduce((sum, rij, j) => sum + rij * tempWeights[j], 0) || 0;
        point[alt.name] = Number(vi.toFixed(4));
      });

      steps.push(point);
    }

    return steps;
  }, [selectedCriterion, weights, alternatives, sawNormalized]);

  // Deteksi titik crossover (dimana pemenang berubah)
  const crossoverPoints = useMemo(() => {
    const points = [];
    let prevWinner = null;

    sensitivityLineData.forEach((point) => {
      const altValues = alternatives.map(a => ({ name: a.name, vi: point[a.name] }));
      altValues.sort((a, b) => b.vi - a.vi);
      const currentWinner = altValues[0]?.name;

      if (prevWinner && currentWinner !== prevWinner) {
        points.push({
          weight: point.weight,
          from: prevWinner,
          to: currentWinner,
        });
      }
      prevWinner = currentWinner;
    });

    return points;
  }, [sensitivityLineData, alternatives]);

  // Hitung sensitivitas per kriteria (seberapa besar Vi berubah)
  const sensitivityScores = useMemo(() => {
    return criteria.map((crit, cIdx) => {
      const otherSum = weights.reduce((s, w, i) => (i !== cIdx ? s + w : s), 0);

      // Vi saat bobot=0 dan saat bobot=1
      const calcVi = (targetW) => {
        const tempW = weights.map((origW, i) => {
          if (i === cIdx) return targetW;
          if (otherSum > 0.0001) return origW / otherSum * (1 - targetW);
          return (1 - targetW) / (weights.length - 1);
        });
        return alternatives.map((_, aIdx) =>
          sawNormalized[aIdx]?.reduce((sum, rij, j) => sum + rij * tempW[j], 0) || 0
        );
      };

      const viAt0 = calcVi(0);
      const viAt100 = calcVi(1);

      // Rata-rata perubahan absolut Vi
      const avgChange = viAt0.reduce((sum, v, i) => sum + Math.abs(viAt100[i] - v), 0) / viAt0.length;

      // Cek apakah ranking berubah
      const rank0 = [...viAt0.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
      const rank100 = [...viAt100.entries()].sort((a, b) => b[1] - a[1]).map(e => e[0]);
      const rankChanged = rank0[0] !== rank100[0];

      return {
        name: crit.name,
        id: crit.id,
        avgChange,
        rankChanged,
        weight: weights[cIdx],
      };
    });
  }, [criteria, weights, alternatives, sawNormalized]);

  const mostSensitive = sensitivityScores.length > 0 
    ? sensitivityScores.reduce((a, b) => a.avgChange > b.avgChange ? a : b, sensitivityScores[0]) 
    : null;
  const leastSensitive = sensitivityScores.length > 0 
    ? sensitivityScores.reduce((a, b) => a.avgChange < b.avgChange ? a : b, sensitivityScores[0]) 
    : null;

  // Custom Tooltip untuk Line Chart
  const CustomLineTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-recharts-tooltip">
          <p className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider">Simulasi Bobot: {label}%</p>
          <div className="mt-1.5 space-y-1">
            {payload.map((item, idx) => (
              <p key={idx} className="text-xs font-semibold" style={{ color: item.color || '#22d3ee' }}>
                {item.name}: <span className="font-extrabold font-mono">{Number(item.value).toFixed(4)}</span>
              </p>
            ))}
          </div>
        </div>
      );
    }
    return null;
  };  return (
    <div className="space-y-8 animate-fadeIn">
      <SectionTitle
        icon={LineChartIcon}
        title="Analisis Sensitivitas"
        subtitle="Uji seberapa stabil hasil peringkat alternatif ketika bobot prioritas kriteria disimulasikan"
      />

      {/* Penjelasan singkat */}
      <Card>
        <div className="flex items-start gap-4 p-1">
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-cyan-400 shrink-0 shadow-md">
            <Lightbulb className="w-5 h-5" />
          </div>
          <div className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
            <p className="font-extrabold text-zinc-200 mb-0.5">Memahami Analisis Sensitivitas</p>
            <p>
              Analisis ini memverifikasi tingkat stabilitas keputusan. Jika peringkat pemenang tidak berubah saat bobot prioritas digeser, keputusan dikatakan <span className="text-emerald-400 font-semibold">robust</span> (kokoh). 
              Sebaliknya, jika sedikit pergeseran bobot langsung merubah pemenang, keputusan tersebut dinilai <span className="text-rose-400 font-semibold">sensitif</span> terhadap kriteria tersebut.
            </p>
          </div>
        </div>
      </Card>

      {/* Storage Status */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-950 border border-zinc-900 text-xs text-zinc-400">
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        <span>Penyimpanan data lokal aktif. Semua perubahan tersimpan otomatis di peramban (browser).</span>
      </div>

      {/* BAGIAN 1 — Slider Bobot Interaktif */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">1</span>
            Simulasi Bobot Interaktif
          </h3>
          <span className="text-[9px] text-zinc-555 font-bold uppercase tracking-wider">Dynamic Redistribution</span>
        </div>
        
        <p className="text-zinc-500 text-xs leading-relaxed mb-6 max-w-2xl">
          Geser slider kriteria untuk menguji skenario perubahan. Sistem akan otomatis mendistribusikan sisa bobot ke kriteria lainnya secara proporsional (total bobot = 100%).
        </p>

        <div className="space-y-5">
          {criteria.map((crit, i) => (
            <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="w-full sm:w-44 shrink-0 flex items-center justify-between sm:justify-start">
                <span className="text-xs font-semibold text-zinc-300 truncate max-w-[120px]">{crit.name}</span>
                <span className="text-[9px] font-mono font-bold bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900 text-zinc-500 ml-2">{crit.id}</span>
              </div>
              
              <div className="flex-1 flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={Math.round(customWeights[i] * 100)}
                  onChange={(e) => handleWeightSlider(i, Number(e.target.value) / 100)}
                  className="flex-1 h-1.5 rounded-full appearance-none cursor-pointer bg-zinc-850 accent-cyan-500 focus:outline-none"
                  style={{
                    background: `linear-gradient(to right, var(--color-cyan-500) ${customWeights[i] * 100}%, #27272a ${customWeights[i] * 100}%)`
                  }}
                />
                
                <div className="w-14 text-right">
                  <span className="font-mono font-bold text-xs text-cyan-450">{Math.round(customWeights[i] * 100)}%</span>
                </div>
                <div className="w-20 text-right border-l border-zinc-900 pl-2">
                  <span className="text-[10px] text-zinc-550 font-mono">AHP: {Math.round(weights[i] * 100)}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex mt-6 pt-4 border-t border-zinc-900">
          <button
            onClick={resetWeights}
            className="px-4.5 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-350 hover:text-white font-bold text-xs flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all btn-tactile cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-zinc-555" />
            Reset ke Bobot Matriks AHP
          </button>
        </div>

        {/* Peringkat Simulasi */}
        <div className="mt-8 border-t border-zinc-900 pt-6">
          <div className="flex items-center gap-3 mb-4">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-zinc-500">Hasil Peringkat Hasil Simulasi</h4>
            {rankingChanged ? (
              <span className="px-2 py-0.5 rounded bg-rose-955/10 text-rose-455 border border-rose-800/20 text-[9px] font-black tracking-wider uppercase">
                Peringkat Berubah
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded bg-emerald-955/10 text-emerald-400 border border-emerald-800/20 text-[9px] font-black tracking-wider uppercase">
                Peringkat Stabil
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
            {customRanking.map((r) => {
              const originalRank = ranking.find(orig => orig.id === r.id)?.rank;
              const changed = originalRank !== r.rank;
              
              const colors = [
                { border: 'border-amber-500/20 bg-amber-500/[0.04]', medal: '🥇' },
                { border: 'border-zinc-500/20 bg-zinc-500/[0.02]', medal: '🥈' },
                { border: 'border-orange-700/20 bg-orange-700/[0.04]', medal: '🥉' }
              ];
              const boxStyle = colors[r.rank - 1] || { border: 'border-zinc-900 bg-zinc-950/20', medal: `#${r.rank}` };

              return (
                <div key={r.id} className={`p-3.5 rounded-xl border ${boxStyle.border} flex flex-col justify-between h-[105px] transition-all`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs font-mono text-zinc-550">{boxStyle.medal}</span>
                    {changed && (
                      <span className="text-[9px] text-amber-500 font-extrabold uppercase bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/15">
                        Asli: #{originalRank}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-zinc-200 truncate">{r.name}</p>
                    <p className="text-zinc-500 font-mono text-xs font-semibold mt-0.5">{fmt(r.vi)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* BAGIAN 2 — Line Chart Sensitivitas */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">2</span>
            Kurva Stabilitas Preferensi
          </h3>
          <span className="text-[9px] text-zinc-555 font-bold uppercase tracking-wider">Crossover Analysis</span>
        </div>
        
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Visualisasikan pergerakan nilai preferensi (Vi) untuk setiap kandidat saat bobot kriteria yang dipilih bervariasi dari 0% hingga 100%. Titik perpotongan antar garis menandakan pergeseran urutan peringkat.
        </p>

        {/* Dropdown pilih kriteria */}
        <div className="flex items-center gap-3 mb-6 bg-zinc-950/20 p-3 rounded-xl border border-zinc-900 w-fit">
          <label className="text-xs font-bold uppercase tracking-wider text-zinc-450">Pilih Kriteria Analisis:</label>
          <select
            value={selectedCriterion}
            onChange={(e) => setSelectedCriterion(Number(e.target.value))}
            className="bg-zinc-900 border border-zinc-850 rounded-xl px-3 py-1.5 text-zinc-200 focus:outline-none focus:border-cyan-500 transition-all cursor-pointer text-xs font-bold"
          >
            {criteria.map((c, i) => (
              <option key={i} value={i}>{c.id} — {c.name}</option>
            ))}
          </select>
        </div>

        {/* Grafik Line Chart */}
        <div className="h-72 w-full bg-zinc-950/20 p-4 rounded-xl border border-zinc-900">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sensitivityLineData} margin={{ top: 15, right: 10, left: -20, bottom: 5 }}>
              <XAxis
                dataKey="weight"
                stroke="#3f3f46"
                tick={{ fontSize: 9, fontFamily: 'monospace' }}
                label={{ value: `Bobot Simulasi ${criteria[selectedCriterion]?.name || ''} (%)`, position: 'insideBottom', offset: -2, fill: '#71717a', fontSize: 10, fontWeight: 'bold' }}
              />
              <YAxis stroke="#3f3f46" tick={{ fontSize: 9, fontFamily: 'monospace' }} label={{ value: 'Nilai Preferensi (Vi)', angle: -90, position: 'insideLeft', fill: '#71717a', fontSize: 10, fontWeight: 'bold' }} />
              <Tooltip content={<CustomLineTooltip />} />
              <Legend wrapperStyle={{ fontSize: '9px', paddingTop: '10px' }} iconSize={8} iconType="circle" />
              {alternatives.map((alt, i) => (
                <Line
                  key={alt.id}
                  type="monotone"
                  dataKey={alt.name}
                  stroke={RADAR_COLORS[i % RADAR_COLORS.length]}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3.5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Info bobot AHP saat ini */}
        <div className="mt-4 px-3.5 py-2 rounded-xl bg-zinc-950 border border-zinc-900 text-xs text-zinc-400 w-fit font-medium">
          <span>📍 Bobot AHP Saat Ini:</span>{' '}
          <strong className="text-cyan-450 font-mono ml-1">{criteria[selectedCriterion]?.name} = {Math.round(weights[selectedCriterion] * 100)}%</strong>
        </div>

        {/* Crossover points */}
        {crossoverPoints.length > 0 ? (
          <div className="mt-5 space-y-2">
            <h4 className="font-bold text-[10px] uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />
              Titik Perubahan Pemenang (Crossover Points)
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {crossoverPoints.map((cp, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-amber-500/[0.02] border border-amber-500/20 text-xs flex items-center gap-2">
                  <span className="font-mono font-black text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Jika Bobot = {cp.weight}%</span>
                  <span className="text-zinc-500">→</span>
                  <span className="text-zinc-300">
                    Pemenang simulasi akan berubah dari <strong className="text-rose-400">{cp.from}</strong> ke <strong className="text-emerald-450">{cp.to}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 p-4 rounded-xl bg-emerald-950/20 border border-emerald-800/40 text-xs text-emerald-400 flex items-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Urutan pemenang 100% stabil. Ranking tergolong robust (kokoh) terhadap perubahan bobot kriteria {criteria[selectedCriterion]?.name}.
          </div>
        )}
      </Card>

      {/* BAGIAN 3 — Ringkasan Sensitivitas Semua Kriteria */}
      <Card>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-sm font-black flex items-center gap-3 text-zinc-200 uppercase tracking-wider">
            <span className="w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-800 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">3</span>
            Matriks Sensitivitas Kriteria
          </h3>
          <span className="text-[9px] text-zinc-555 font-bold uppercase tracking-wider">Overall Impact</span>
        </div>
        
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Berikut adalah rincian indeks dampak sensitivitas untuk masing-masing kriteria kualitatif terhadap perangkingan keseluruhan.
        </p>

        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-sm" id="tabel-sensitivitas">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Nama Kriteria</th>
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-32">Bobot Asli AHP</th>
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-36">Indeks Perubahan (Δ Vi)</th>
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-36">Stabilitas Peringkat</th>
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-48">Tingkat Sensitivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {[...sensitivityScores].sort((a, b) => b.avgChange - a.avgChange).map((score, i) => {
                const sensitivityLevel = score.avgChange > 0.15 ? 'Tinggi' : score.avgChange > 0.08 ? 'Sedang' : 'Rendah';
                const levelColors = {
                  'Tinggi': { bar: 'bg-rose-500', text: 'text-rose-455', badge: 'bg-rose-500/10 border-rose-500/20 text-rose-455' },
                  'Sedang': { bar: 'bg-amber-500', text: 'text-amber-500', badge: 'bg-amber-500/10 border-amber-500/20 text-amber-500' },
                  'Rendah': { bar: 'bg-emerald-500', text: 'text-emerald-450', badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' }
                };
                const style = levelColors[sensitivityLevel];

                return (
                  <tr key={score.id} className="hover:bg-zinc-900/10 transition-colors">
                    <td className="px-4 py-3.5 font-bold text-zinc-300">
                      <span className="font-mono text-cyan-400 mr-2">{score.id}</span>
                      <span className="text-xs font-semibold">{score.name}</span>
                    </td>
                    <td className="px-4 py-3.5 text-center font-mono text-xs text-zinc-400">{Math.round(score.weight * 100)}%</td>
                    <td className="px-4 py-3.5 text-center font-mono text-xs font-bold text-zinc-350">{fmt(score.avgChange)}</td>
                    <td className="px-4 py-3.5 text-center">
                      {score.rankChanged ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-455 border border-rose-500/20 text-[9px] font-black tracking-wider uppercase">Sensitif</span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-black tracking-wider uppercase">Stabil</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3 justify-center">
                        <div className="w-full max-w-[80px] h-1.5 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${style.bar} transition-all duration-500`}
                            style={{ width: `${Math.min(score.avgChange / 0.3 * 100, 100)}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-black uppercase tracking-wider ${style.text}`}>{sensitivityLevel}</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Kesimpulan Sensitivitas */}
        {mostSensitive && leastSensitive && (
          <div className="mt-6 p-5 rounded-2xl bg-cyan-950/10 border border-cyan-900/30 text-zinc-300 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full" />
            <h4 className="font-bold text-xs uppercase tracking-wider text-cyan-400 mb-3 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-cyan-450" />
              Rangkuman Analisis Sensitivitas
            </h4>
            <div className="text-zinc-350 text-xs sm:text-sm leading-relaxed space-y-2.5 relative">
              <p>
                Kriteria <strong className="text-amber-400 font-extrabold">{mostSensitive.name}</strong> dinilai sebagai kriteria yang <strong>paling sensitif</strong> terhadap perubahan keputusan, dengan indeks rata-rata pergeseran Vi sebesar <strong className="font-mono">{fmt(mostSensitive.avgChange)}</strong>. 
                {mostSensitive.rankChanged 
                  ? ' Pergeseran minor pada bobot kriteria ini berpotensi memicu perubahan pemenang.' 
                  : ' Meskipun demikian, peringkat pemenang tetap stabil terhadap pergeseran bobot.'}
              </p>
              
              <p>
                Sementara itu, kriteria <strong className="text-emerald-400 font-extrabold">{leastSensitive.name}</strong> diidentifikasi sebagai yang <strong>paling stabil</strong>, dengan indeks pergeseran Vi terkecil hanya sebesar <strong className="font-mono">{fmt(leastSensitive.avgChange)}</strong>.
              </p>
              
              <div className="mt-4 pt-3 border-t border-zinc-900/60">
                {sensitivityScores.filter(s => s.rankChanged).length === 0 ? (
                  <p className="text-emerald-450 font-bold text-xs sm:text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                    Kesimpulan Akhir: Hasil perangkingan berskala ROBUST (Kokoh). Peringkat pertama tidak tergantikan oleh simulasi bobot manapun. Hasil keputusan kredibel secara akademik.
                  </p>
                ) : (
                  <p className="text-amber-500 font-bold text-xs sm:text-sm flex items-start gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                    Kesimpulan Akhir: Ditemukan {sensitivityScores.filter(s => s.rankChanged).length} kriteria sensitif yang dapat memicu alterasi peringkat pertama. Penetapan bobot awal via AHP perlu mendapat tinjauan teliti.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
