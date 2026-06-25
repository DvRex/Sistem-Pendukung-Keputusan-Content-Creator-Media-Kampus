import { 
  Info, 
  Scale, 
  Layers, 
  Ruler, 
  Table, 
  BookOpen, 
  GraduationCap,
  Sparkles,
  Award,
  Hash,
  Database,
  Cpu,
  Calendar
} from 'lucide-react';
import Card from '../components/Card';
import SectionTitle from '../components/SectionTitle';
import { RI_TABLE } from '../constants';

export default function TentangTab({ criteria, alternatives }) {
  return (
    <div className="space-y-8 animate-fadeIn">
      <SectionTitle 
        icon={Info} 
        title="Tentang Aplikasi" 
        subtitle="Informasi metodologis dan detail proyek Sistem Pendukung Keputusan" 
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Penjelasan AHP */}
        <Card className="flex flex-col justify-between hover:border-zinc-800 transition-all duration-300">
          <div>
            <h3 className="text-base font-black mb-4 text-cyan-400 flex items-center gap-2 uppercase tracking-wider">
              <Scale className="w-5 h-5" strokeWidth={1.5} />
              Metode AHP (Analytical Hierarchy Process)
            </h3>
            <div className="text-zinc-400 text-xs sm:text-sm leading-relaxed space-y-3">
              <p>
                <strong>Analytical Hierarchy Process (AHP)</strong> adalah metode pengambilan keputusan multi-kriteria yang dikembangkan oleh <strong>Thomas L. Saaty</strong> pada tahun 1970-an. Metode ini memecah masalah multi-faktor yang kompleks menjadi suatu struktur hierarki kriteria dan sub-kriteria.
              </p>
              <p>
                Kelebihan utama AHP adalah kemampuannya mengukur kepentingan kualitatif menggunakan perbandingan berpasangan (<em>pairwise comparison</em>) dan memverifikasi konsistensi penilaian logis pengambil keputusan.
              </p>
              
              <div className="mt-4 pt-3 border-t border-zinc-900/40">
                <p className="font-bold text-zinc-350 mb-3 text-[10px] uppercase tracking-wider">Alur Tahapan AHP:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { no: '1', title: 'Struktur Hierarki', desc: 'Menyusun kriteria & alternatif' },
                    { no: '2', title: 'Perbandingan', desc: 'Penilaian berpasangan (1-9)' },
                    { no: '3', title: 'Sintesis', desc: 'Normalisasi & hitung bobot' },
                    { no: '4', title: 'Uji Konsistensi', desc: 'Uji rasio konsistensi CR < 0.10' },
                  ].map((step, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-zinc-950/40 border border-zinc-900 flex items-start gap-2.5">
                      <span className="w-5.5 h-5.5 rounded-lg bg-cyan-950/20 border border-cyan-800/20 text-cyan-400 font-mono text-xs font-black flex items-center justify-center shrink-0">
                        {step.no}
                      </span>
                      <div>
                        <p className="text-zinc-200 font-bold text-[11px] leading-tight">{step.title}</p>
                        <p className="text-zinc-550 text-[9px] leading-tight mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Penjelasan SAW */}
        <Card className="flex flex-col justify-between hover:border-zinc-800 transition-all duration-300">
          <div>
            <h3 className="text-base font-black mb-4 text-cyan-400 flex items-center gap-2 uppercase tracking-wider">
              <Layers className="w-5 h-5" strokeWidth={1.5} />
              Metode SAW (Simple Additive Weighting)
            </h3>
            <div className="text-zinc-400 text-xs sm:text-sm leading-relaxed space-y-3">
              <p>
                <strong>Simple Additive Weighting (SAW)</strong> atau yang sering disebut sebagai metode penjumlahan terbobot, merupakan salah satu metode klasikal yang paling populer untuk menyelesaikan masalah MADM (Multi-Attribute Decision Making).
              </p>
              <p>
                Konsep dasar metode SAW adalah mencari penjumlahan terbobot dari rating kinerja pada setiap alternatif di semua atribut kriteria. Sebelum penjumlahan dilakukan, seluruh nilai kriteria harus dinormalisasi berdasarkan tipenya (kriteria keuntungan/benefit atau kriteria biaya/cost).
              </p>
              
              <div className="mt-4 pt-3 border-t border-zinc-900/40">
                <p className="font-bold text-zinc-350 mb-3 text-[10px] uppercase tracking-wider">Alur Tahapan SAW:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {[
                    { no: '1', title: 'Atribut Kriteria', desc: 'Tentukan tipe Benefit / Cost' },
                    { no: '2', title: 'Matriks Awal', desc: 'Kumpulkan data alternatif' },
                    { no: '3', title: 'Normalisasi', desc: 'Skala r_ij bernilai [0,1]' },
                    { no: '4', title: 'Skor Akhir', desc: 'Kalkulasi Vi = Σ Wi * r_ij' },
                  ].map((step, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-zinc-950/40 border border-zinc-900 flex items-start gap-2.5">
                      <span className="w-5.5 h-5.5 rounded-lg bg-cyan-950/20 border border-cyan-800/20 text-cyan-400 font-mono text-xs font-black flex items-center justify-center shrink-0">
                        {step.no}
                      </span>
                      <div>
                        <p className="text-zinc-200 font-bold text-[11px] leading-tight">{step.title}</p>
                        <p className="text-zinc-550 text-[9px] leading-tight mt-0.5">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabel Skala Saaty */}
      <Card hover:border-zinc-800 transition-all duration-300>
        <h3 className="text-base font-black mb-3 text-zinc-200 flex items-center gap-2 uppercase tracking-wider">
          <Ruler className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          Skala Perbandingan Berpasangan Saaty
        </h3>
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Skala angka 1 sampai 9 berikut digunakan sebagai dasar pengisian matriks perbandingan berpasangan dalam mengukur kepentingan relatif suatu kriteria dibanding kriteria lainnya.
        </p>

        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-xs sm:text-sm" id="tabel-skala-saaty">
            <thead>
              <tr className="bg-zinc-900/60 text-zinc-400 border-b border-zinc-900">
                <th className="px-4 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-24">Intensitas</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-1/3">Keterangan Kepentingan</th>
                <th className="px-4 py-3 text-left font-bold uppercase tracking-wider text-[10px] text-zinc-500">Penjelasan Logis</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900/60">
              {[
                { val: '1', desc: 'Sama Penting', exp: 'Kedua elemen memberikan kontribusi yang sama terhadap tujuan' },
                { val: '3', desc: 'Sedikit Lebih Penting', exp: 'Pengalaman dan penilaian sedikit memihak satu elemen dibanding yang lain' },
                { val: '5', desc: 'Lebih Penting', exp: 'Pengalaman dan penilaian sangat memihak satu elemen dibanding yang lain' },
                { val: '7', desc: 'Sangat Penting', exp: 'Satu elemen sangat kuat disukai dan secara praktis dominansinya terbukti nyata' },
                { val: '9', desc: 'Mutlak Lebih Penting', exp: 'Bukti yang mendukung satu elemen dibanding elemen lain memiliki derajat penegasan tertinggi' },
                { val: '2, 4, 6, 8', desc: 'Nilai Tengah', exp: 'Diberikan ketika kompromi atau penilaian antara dua pilihan yang berdekatan diperlukan' },
                { val: 'Kebalikan', desc: 'Rasio 1 / x', exp: 'Jika kriteria i memiliki intensitas x dibanding j, maka j memiliki nilai 1/x dibanding i' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-zinc-900/10 transition-colors">
                  <td className="px-4 py-3.5 text-center font-mono font-extrabold text-cyan-400">
                    <span className="px-2 py-0.5 rounded bg-cyan-950/20 border border-cyan-800/20 text-[11px] font-black">{row.val}</span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-zinc-200 text-xs sm:text-sm">{row.desc}</td>
                  <td className="px-4 py-3.5 text-zinc-450 font-medium leading-relaxed text-xs">{row.exp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Tabel RI */}
      <Card hover:border-zinc-800 transition-all duration-300>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-black text-zinc-200 flex items-center gap-2 uppercase tracking-wider">
            <Table className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
            Tabel Konstanta Random Index (RI) Saaty
          </h3>
          <span className="text-[9px] text-zinc-550 font-bold uppercase tracking-wider">Dynamic Reference Highlight</span>
        </div>
        <p className="text-zinc-500 text-xs leading-relaxed mb-5 max-w-2xl">
          Konstanta indeks acak (RI) merupakan nilai acak yang digunakan sebagai pembagi indeks konsistensi (CI) untuk mengukur rasio konsistensi logis matriks: <code className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-900 font-mono text-[10px] text-zinc-400">CR = CI / RI</code>. Kolom yang disorot menunjukkan ordo yang saat ini Anda gunakan berdasarkan jumlah kriteria.
        </p>

        <div className="overflow-x-auto rounded-xl border border-zinc-900 bg-zinc-950/20">
          <table className="w-full text-xs" id="tabel-ri">
            <thead>
              <tr className="bg-zinc-900/60 border-b border-zinc-900">
                <th className="px-3 py-3 text-center font-bold uppercase tracking-wider text-[10px] text-zinc-500 w-24">Ordo Matriks (n)</th>
                {Array.from({ length: 10 }, (_, i) => {
                  const isCurrent = criteria.length === i + 1;
                  return (
                    <th key={i} className={`px-3 py-3 text-center font-mono font-bold text-xs transition-all ${
                      isCurrent 
                        ? 'text-cyan-400 bg-cyan-950/30 border-x border-cyan-800/20 shadow-inner font-black' 
                        : 'text-zinc-400'
                    }`}>
                      {i + 1}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr className="bg-zinc-950/10 font-bold text-center">
                <td className="px-3 py-3.5 text-zinc-450 uppercase tracking-wider text-[10px]">Nilai RI</td>
                {RI_TABLE.map((ri, i) => {
                  const isCurrent = criteria.length === i + 1;
                  return (
                    <td key={i} className={`px-3 py-3.5 font-mono text-xs transition-all ${
                      isCurrent 
                        ? 'text-cyan-450 bg-cyan-950/20 border-x border-cyan-800/15 font-black text-sm' 
                        : 'text-zinc-350'
                    }`}>
                      {ri.toFixed(2)}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </Card>

      {/* Info Proyek */}
      <Card glow>
        <h3 className="text-base font-black mb-4 text-zinc-200 flex items-center gap-2 uppercase tracking-wider">
          <GraduationCap className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          Informasi Proyek Akademis
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { icon: BookOpen, label: 'Mata Kuliah', value: 'Sistem Pendukung Keputusan' },
            { icon: Sparkles, label: 'Metodologi Analisis', value: 'Gabungan SAW & AHP' },
            { icon: Hash, label: 'Jumlah Kriteria', value: `${criteria.length} Kriteria Terdaftar` },
            { icon: Database, label: 'Jumlah Alternatif', value: `${alternatives.length} Alternatif Terdaftar` },
            { icon: Cpu, label: 'Teknologi Frontend', value: 'React + Vite' },
            { icon: Calendar, label: 'Tahun Proyek', value: '2026' },
          ].map((item, i) => {
            const InfoIcon = item.icon;
            return (
              <div key={i} className="flex items-center gap-3.5 p-4 rounded-xl bg-zinc-900/40 border border-zinc-850 shadow-sm hover:border-cyan-800/20 hover:bg-zinc-900/60 duration-300 transition-all">
                <div className="w-9 h-9 rounded-lg bg-zinc-950 border border-zinc-900 flex items-center justify-center text-cyan-400 shrink-0">
                  <InfoIcon className="w-4 h-4" strokeWidth={1.5} />
                </div>
                <div className="min-w-0">
                  <p className="text-zinc-550 text-[10px] font-bold uppercase tracking-wider">{item.label}</p>
                  <p className="font-extrabold text-xs sm:text-sm text-zinc-300 truncate mt-0.5">{item.value}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
