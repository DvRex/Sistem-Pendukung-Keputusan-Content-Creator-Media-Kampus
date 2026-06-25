// ============================================================
// SPK Pemilihan Content Creator Media Kampus
// Metode: SAW (Simple Additive Weighting) & AHP (Analytical Hierarchy Process)
// Semua kalkulasi dilakukan di frontend menggunakan React hooks
// ============================================================

import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  RI_TABLE,
  DEFAULT_CRITERIA,
  DEFAULT_AHP_MATRIX,
  DEFAULT_ALTERNATIVES,
} from './constants';
import {
  loadFromStorage,
  saveToStorage,
  findClosestSaaty,
  STORAGE_KEY,
} from './utils';
import DashboardTab from './tabs/DashboardTab';
import AHPTab from './tabs/AHPTab';
import SAWTab from './tabs/SAWTab';
import HasilTab from './tabs/HasilTab';
import TentangTab from './tabs/TentangTab';
import SensitivityTab from './tabs/SensitivityTab';
import Sidebar from './components/Sidebar';
import CandidateModal from './components/CandidateModal';
import CompareModal from './components/CompareModal';
import ConfirmModal from './components/ConfirmModal';
import { 
  LayoutDashboard, 
  Scale, 
  Layers, 
  Trophy, 
  LineChart, 
  Info 
} from 'lucide-react';

export default function App() {
  // --- State Management (dengan localStorage) ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [inspectedCandidate, setInspectedCandidate] = useState(null);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('theme-accent') || 'cyan';
    } catch(e) {
      return 'cyan';
    }
  });
  const [toasts, setToasts] = useState([]);
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    isDanger: true,
  });

  const triggerConfirm = useCallback((title, message, onConfirm, isDanger = true) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm,
      isDanger,
    });
  }, []);

  // Sinkronisasi tema aksen warna ke body class
  useEffect(() => {
    try {
      localStorage.setItem('theme-accent', theme);
    } catch(e) {}
    document.body.className = `theme-${theme}`;
  }, [theme]);

  // Handler toast
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);

  // Muat data tersimpan dari localStorage saat pertama kali render
  const savedData = useMemo(() => loadFromStorage(), []);

  const [criteria, setCriteria] = useState(
    savedData?.criteria || JSON.parse(JSON.stringify(DEFAULT_CRITERIA))
  );
  const [ahpMatrix, setAhpMatrix] = useState(
    savedData?.ahpMatrix || DEFAULT_AHP_MATRIX.map(r => [...r])
  );
  const [alternatives, setAlternatives] = useState(
    savedData?.alternatives || DEFAULT_ALTERNATIVES.map(a => ({ ...a, values: [...a.values] }))
  );

  // Auto-save ke localStorage setiap kali data berubah
  useEffect(() => {
    saveToStorage({ criteria, ahpMatrix, alternatives });
  }, [criteria, ahpMatrix, alternatives]);

  const n = criteria.length; // Jumlah kriteria saat ini

  // ============================================================
  // KALKULASI AHP (semua menggunakan useMemo untuk real-time)
  // ============================================================

  // Langkah 1: Jumlah kolom matriks perbandingan
  const columnSums = useMemo(() => {
    const sums = new Array(n).fill(0);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        sums[j] += ahpMatrix[i]?.[j] || 0;
      }
    }
    return sums;
  }, [ahpMatrix, n]);

  // Langkah 2: Matriks normalisasi (setiap sel / jumlah kolomnya)
  const normalizedMatrix = useMemo(() => {
    return ahpMatrix.map((row, i) =>
      row.map((val, j) => (columnSums[j] !== 0 ? val / columnSums[j] : 0))
    );
  }, [ahpMatrix, columnSums]);

  // Langkah 3: Priority vector / bobot (rata-rata setiap baris)
  const weights = useMemo(() => {
    return normalizedMatrix.map(row => {
      const sum = row.reduce((a, b) => a + b, 0);
      return sum / n;
    });
  }, [normalizedMatrix, n]);

  // Langkah 4: Weighted sum vector (matriks asli × vektor bobot)
  const weightedSumVector = useMemo(() => {
    return ahpMatrix.map((row, i) => {
      return row.reduce((sum, val, j) => sum + val * weights[j], 0);
    });
  }, [ahpMatrix, weights]);

  // Langkah 5: λmax (rata-rata dari weighted_sum[i] / bobot[i])
  const lambdaMax = useMemo(() => {
    if (weights.some(w => w === 0)) return n;
    const ratios = weightedSumVector.map((ws, i) => ws / weights[i]);
    return ratios.reduce((a, b) => a + b, 0) / n;
  }, [weightedSumVector, weights, n]);

  // Langkah 6: CI = (λmax - n) / (n - 1)
  const CI = useMemo(() => {
    if (n <= 1) return 0;
    return (lambdaMax - n) / (n - 1);
  }, [lambdaMax, n]);

  // Langkah 7: RI dari tabel
  const RI = useMemo(() => {
    if (n <= 1) return 0;
    return RI_TABLE[n - 1] || 0;
  }, [n]);

  // Langkah 8: CR = CI / RI
  const CR = useMemo(() => {
    if (RI === 0) return 0;
    return CI / RI;
  }, [CI, RI]);

  // Status konsistensi
  const isConsistent = CR < 0.10;

  // ============================================================
  // KALKULASI SAW (semua menggunakan useMemo untuk real-time)
  // ============================================================

  // Langkah 1: Nilai max (benefit) dan min (cost) per kolom
  const columnExtremes = useMemo(() => {
    return criteria.map((crit, j) => {
      const colValues = alternatives.map(a => a.values[j] || 0).filter(v => v > 0);
      if (colValues.length === 0) return { max: 1, min: 1 };
      return {
        max: Math.max(...colValues),
        min: Math.min(...colValues),
      };
    });
  }, [alternatives, criteria]);

  // Langkah 2: Matriks normalisasi SAW
  const sawNormalized = useMemo(() => {
    return alternatives.map(alt =>
      alt.values.map((val, j) => {
        const extreme = columnExtremes[j];
        if (!extreme || !val) return 0;
        if (criteria[j]?.type === 'cost') {
          return extreme.min / val;
        }
        return val / extreme.max; // benefit
      })
    );
  }, [alternatives, criteria, columnExtremes]);

  // Langkah 3: Matriks weighted (r_ij × Wi)
  const sawWeighted = useMemo(() => {
    return sawNormalized.map(row =>
      row.map((val, j) => val * (weights[j] || 0))
    );
  }, [sawNormalized, weights]);

  // Langkah 4: Nilai preferensi Vi = Σ(Wi × r_ij) per alternatif
  const viValues = useMemo(() => {
    return sawWeighted.map(row => row.reduce((a, b) => a + b, 0));
  }, [sawWeighted]);

  // Langkah 5: Ranking (Vi descending)
  const ranking = useMemo(() => {
    return alternatives
      .map((alt, i) => ({
        ...alt,
        vi: viValues[i],
        index: i,
      }))
      .sort((a, b) => b.vi - a.vi)
      .map((item, rank) => ({ ...item, rank: rank + 1 }));
  }, [alternatives, viValues]);

  // Winner (rank 1)
  const winner = ranking.length > 0 ? ranking[0] : null;

  // ============================================================
  // HANDLER FUNGSI — Kriteria
  // ============================================================

  // Tambah kriteria baru
  const handleAddCriteria = useCallback(() => {
    if (criteria.length >= 7) return;
    const newId = `C${criteria.length + 1}`;
    const newCriteria = [...criteria, { id: newId, name: `Kriteria ${criteria.length + 1}`, type: 'benefit' }];
    setCriteria(newCriteria);

    // Perbesar matriks AHP
    const newN = newCriteria.length;
    const newMatrix = Array.from({ length: newN }, (_, i) =>
      Array.from({ length: newN }, (_, j) => {
        if (i === j) return 1;
        if (i < ahpMatrix.length && j < ahpMatrix.length) return ahpMatrix[i][j];
        return 1;
      })
    );
    setAhpMatrix(newMatrix);

    // Tambah kolom nilai ke semua alternatif
    setAlternatives(prev => prev.map(a => ({
      ...a,
      values: [...a.values, 50]
    })));
    showToast(`Kriteria ${newId} (${newCriteria[newCriteria.length - 1].name}) berhasil ditambahkan!`);
  }, [criteria, ahpMatrix, showToast]);

  // Hapus kriteria
  const handleDeleteCriteria = useCallback((index) => {
    if (criteria.length <= 2) return;
    const newCriteria = criteria.filter((_, i) => i !== index);
    setCriteria(newCriteria);

    // Perkecil matriks AHP
    const newMatrix = ahpMatrix
      .filter((_, i) => i !== index)
      .map(row => row.filter((_, j) => j !== index));
    setAhpMatrix(newMatrix);

    // Hapus kolom dari alternatif
    setAlternatives(prev => prev.map(a => ({
      ...a,
      values: a.values.filter((_, i) => i !== index)
    })));
    showToast(`Kriteria ${criteria[index]?.id || ''} berhasil dihapus!`, 'error');
  }, [criteria, ahpMatrix, showToast]);

  // Update nama kriteria
  const handleCriteriaNameChange = useCallback((index, newName) => {
    setCriteria(prev => prev.map((c, i) => i === index ? { ...c, name: newName } : c));
  }, []);

  // Update tipe kriteria
  const handleCriteriaTypeChange = useCallback((index, newType) => {
    setCriteria(prev => prev.map((c, i) => i === index ? { ...c, type: newType } : c));
  }, []);

  // ============================================================
  // HANDLER FUNGSI — Matriks AHP
  // ============================================================

  // Update sel matriks AHP (otomatis update kebalikannya)
  const handleMatrixChange = useCallback((i, j, value) => {
    const numVal = Number(value);
    if (isNaN(numVal) || numVal <= 0) return;
    const closestVal = findClosestSaaty(numVal);
    setAhpMatrix(prev => {
      const newMatrix = prev.map(r => [...r]);
      newMatrix[i][j] = closestVal;
      newMatrix[j][i] = 1 / closestVal; // kebalikan otomatis
      return newMatrix;
    });
  }, []);

  // ============================================================
  // HANDLER FUNGSI — Alternatif
  // ============================================================

  // Tambah alternatif baru
  const handleAddAlternative = useCallback(() => {
    if (alternatives.length >= 10) return;
    const newId = `A${alternatives.length + 1}`;
    setAlternatives(prev => [
      ...prev,
      { id: newId, name: newName, values: new Array(criteria.length).fill(50) }
    ]);
    showToast(`Alternatif baru (${newName}) berhasil ditambahkan!`);
  }, [alternatives.length, criteria.length, showToast]);

  // Hapus alternatif
  const handleDeleteAlternative = useCallback((index) => {
    if (alternatives.length <= 2) return;
    const targetName = alternatives[index]?.name || '';
    setAlternatives(prev => prev.filter((_, i) => i !== index));
    showToast(`Alternatif ${targetName} berhasil dihapus!`, 'error');
  }, [alternatives.length, showToast]);

  // Update nama alternatif
  const handleAlternativeNameChange = useCallback((index, newName) => {
    setAlternatives(prev => prev.map((a, i) => i === index ? { ...a, name: newName } : a));
  }, []);

  // Update nilai alternatif
  const handleAlternativeValueChange = useCallback((altIndex, critIndex, value) => {
    const numVal = Number(value);
    if (isNaN(numVal)) return;
    const clampedVal = Math.max(0, Math.min(100, numVal));
    setAlternatives(prev => prev.map((a, i) => {
      if (i !== altIndex) return a;
      const newValues = [...a.values];
      newValues[critIndex] = clampedVal;
      return { ...a, values: newValues };
    }));
  }, []);

  // Reset seluruh data ke default (dengan konfirmasi)
  const handleResetAlternatives = useCallback(() => {
    triggerConfirm(
      'Reset Seluruh Data?',
      'Apakah Anda yakin ingin mengatur ulang semua data kriteria, perbandingan AHP, dan alternatif kembali ke pengaturan awal bawaan? Seluruh perubahan Anda saat ini akan dihapus.',
      () => {
        setAlternatives(DEFAULT_ALTERNATIVES.map(a => ({ ...a, values: [...a.values] })));
        setCriteria(JSON.parse(JSON.stringify(DEFAULT_CRITERIA)));
        setAhpMatrix(DEFAULT_AHP_MATRIX.map(r => [...r]));
        try { localStorage.removeItem(STORAGE_KEY); } catch(e) {}
        showToast('Seluruh data berhasil di-reset ke default!', 'success');
      },
      true // isDanger
    );
  }, [triggerConfirm, showToast]);

  // Reset matriks AHP secara terpisah (dengan konfirmasi)
  const handleResetAHPMatrix = useCallback(() => {
    triggerConfirm(
      'Reset Matriks AHP?',
      'Apakah Anda yakin ingin mengatur ulang matriks perbandingan kriteria AHP saja? Data kriteria dan nilai kualitatif alternatif akan tetap dipertahankan.',
      () => {
        if (criteria.length === DEFAULT_CRITERIA.length) {
          setAhpMatrix(DEFAULT_AHP_MATRIX.map(r => [...r]));
        } else {
          const newMatrix = Array.from({ length: criteria.length }, (_, i) =>
            Array.from({ length: criteria.length }, () => 1)
          );
          setAhpMatrix(newMatrix);
        }
        showToast('Matriks perbandingan AHP berhasil di-reset!', 'success');
      },
      false // isDanger
    );
  }, [criteria.length, triggerConfirm, showToast]);

  // ============================================================
  // VALIDASI
  // ============================================================
  const validationErrors = useMemo(() => {
    const errors = [];
    // Cek nama kriteria kosong
    criteria.forEach((c, i) => {
      if (!c.name.trim()) errors.push(`Nama kriteria C${i + 1} tidak boleh kosong`);
    });
    // Cek nama alternatif kosong
    alternatives.forEach((a, i) => {
      if (!a.name.trim()) errors.push(`Nama alternatif A${i + 1} tidak boleh kosong`);
    });
    // Cek nilai alternatif
    alternatives.forEach((a, i) => {
      a.values.forEach((v, j) => {
        if (v <= 0) errors.push(`Nilai ${a.name} untuk ${criteria[j]?.name || `C${j+1}`} harus > 0`);
      });
    });
    // Cek minimal
    if (criteria.length < 2) errors.push('Minimal 2 kriteria diperlukan');
    if (alternatives.length < 2) errors.push('Minimal 2 alternatif diperlukan');
    return errors;
  }, [criteria, alternatives]);

  // Data untuk radar chart
  const radarData = useMemo(() => {
    return criteria.map((crit, j) => {
      const entry = { criteria: crit.name };
      alternatives.forEach(alt => {
        entry[alt.name] = alt.values[j] || 0;
      });
      return entry;
    });
  }, [criteria, alternatives]);

  // Data untuk bar chart bobot AHP
  const weightsChartData = useMemo(() => {
    return criteria.map((c, i) => ({
      name: c.name,
      bobot: weights[i] || 0,
    }));
  }, [criteria, weights]);

  // Data untuk bar chart Vi
  const viChartData = useMemo(() => {
    return ranking.map((r) => ({
      name: r.name,
      vi: r.vi,
      rank: r.rank,
    }));
  }, [ranking]);

  // ============================================================
  // DEFINISI TAB
  // ============================================================
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'ahp', label: 'AHP', icon: Scale },
    { id: 'saw', label: 'SAW', icon: Layers },
    { id: 'hasil', label: 'Hasil', icon: Trophy },
    { id: 'sensitivitas', label: 'Sensitivitas', icon: LineChart },
    { id: 'tentang', label: 'Tentang', icon: Info },
  ];

  // ============================================================
  // RENDER
  // ============================================================
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-['Inter',sans-serif] flex flex-col md:flex-row">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        tabs={tabs} 
        isCollapsed={isCollapsed} 
        setIsCollapsed={setIsCollapsed} 
        isMobileOpen={isMobileOpen} 
        setIsMobileOpen={setIsMobileOpen} 
        theme={theme}
        setTheme={setTheme}
        onOpenCompare={() => setIsCompareOpen(true)}
      />

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* === KONTEN UTAMA === */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-8">
        {activeTab === 'dashboard' && (
          <DashboardTab
            criteria={criteria}
            alternatives={alternatives}
            isConsistent={isConsistent}
            CR={CR}
            winner={winner}
            ranking={ranking}
            weights={weights}
            setActiveTab={setActiveTab}
            onInspectCandidate={setInspectedCandidate}
          />
        )}
        {activeTab === 'ahp' && (
          <AHPTab
            criteria={criteria}
            ahpMatrix={ahpMatrix}
            normalizedMatrix={normalizedMatrix}
            columnSums={columnSums}
            weights={weights}
            lambdaMax={lambdaMax}
            CI={CI}
            RI={RI}
            CR={CR}
            isConsistent={isConsistent}
            weightsChartData={weightsChartData}
            onAddCriteria={handleAddCriteria}
            onDeleteCriteria={handleDeleteCriteria}
            onCriteriaNameChange={handleCriteriaNameChange}
            onCriteriaTypeChange={handleCriteriaTypeChange}
            onMatrixChange={handleMatrixChange}
            n={n}
            showToast={showToast}
            onResetMatrix={handleResetAHPMatrix}
          />
        )}
        {activeTab === 'saw' && (
          <SAWTab
            criteria={criteria}
            alternatives={alternatives}
            weights={weights}
            columnExtremes={columnExtremes}
            sawNormalized={sawNormalized}
            sawWeighted={sawWeighted}
            viValues={viValues}
            ranking={ranking}
            isConsistent={isConsistent}
            validationErrors={validationErrors}
            onAddAlternative={handleAddAlternative}
            onDeleteAlternative={handleDeleteAlternative}
            onAlternativeNameChange={handleAlternativeNameChange}
            onAlternativeValueChange={handleAlternativeValueChange}
            onReset={handleResetAlternatives}
          />
        )}
        {activeTab === 'hasil' && (
          <HasilTab
            ranking={ranking}
            criteria={criteria}
            alternatives={alternatives}
            viChartData={viChartData}
            radarData={radarData}
            isConsistent={isConsistent}
            CR={CR}
            weights={weights}
            ahpMatrix={ahpMatrix}
            normalizedMatrix={normalizedMatrix}
            columnSums={columnSums}
            lambdaMax={lambdaMax}
            CI={CI}
            RI={RI}
            columnExtremes={columnExtremes}
            sawNormalized={sawNormalized}
            sawWeighted={sawWeighted}
            viValues={viValues}
            onInspectCandidate={setInspectedCandidate}
            showToast={showToast}
          />
        )}
        {activeTab === 'sensitivitas' && (
          <SensitivityTab
            criteria={criteria}
            alternatives={alternatives}
            weights={weights}
            sawNormalized={sawNormalized}
            ranking={ranking}
          />
        )}
        {activeTab === 'tentang' && <TentangTab criteria={criteria} alternatives={alternatives} />}
        </main>

        {/* === FOOTER === */}
        <footer className="border-t border-zinc-900/60 bg-zinc-950/30 py-6 text-center text-zinc-500 text-xs sm:text-sm">
          <p>© 2026 — SPK Pemilihan Content Creator Media Kampus • Metode SAW & AHP</p>
        </footer>
      </div>

      <CandidateModal
        isOpen={inspectedCandidate !== null}
        onClose={() => setInspectedCandidate(null)}
        candidate={inspectedCandidate}
        criteria={criteria}
        weights={weights}
      />

      <CompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        alternatives={alternatives}
        criteria={criteria}
        ranking={ranking}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        isDanger={confirmModal.isDanger}
      />

      {/* Floating Toast Notification Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2.5 animate-fadeIn pointer-events-auto max-w-sm bg-zinc-900/90 backdrop-blur-md
              ${toast.type === 'success' 
                ? 'border-emerald-800/40 text-emerald-400' 
                : toast.type === 'error' 
                ? 'border-rose-800/40 text-rose-400' 
                : 'border-zinc-800 text-zinc-400'
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${
              toast.type === 'success' ? 'bg-emerald-400' : toast.type === 'error' ? 'bg-rose-400' : 'bg-zinc-400'
            }`} />
            <span className="text-xs font-semibold">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
