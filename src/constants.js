// ============================================================
// KONSTANTA & DATA DEFAULT
// ============================================================

// Tabel Random Index (RI) untuk AHP — n=1 sampai n=10
export const RI_TABLE = [0, 0, 0.58, 0.90, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49];

// Skala Saaty untuk dropdown matriks perbandingan
export const SAATY_OPTIONS = [
  { value: 9, label: '9' },
  { value: 8, label: '8' },
  { value: 7, label: '7' },
  { value: 6, label: '6' },
  { value: 5, label: '5' },
  { value: 4, label: '4' },
  { value: 3, label: '3' },
  { value: 2, label: '2' },
  { value: 1, label: '1' },
  { value: 1/2, label: '1/2' },
  { value: 1/3, label: '1/3' },
  { value: 1/4, label: '1/4' },
  { value: 1/5, label: '1/5' },
  { value: 1/6, label: '1/6' },
  { value: 1/7, label: '1/7' },
  { value: 1/8, label: '1/8' },
  { value: 1/9, label: '1/9' },
];

// Data kriteria default
export const DEFAULT_CRITERIA = [
  { id: 'C1', name: 'Kreativitas', type: 'benefit' },
  { id: 'C2', name: 'Jumlah Followers', type: 'benefit' },
  { id: 'C3', name: 'Engagement', type: 'benefit' },
  { id: 'C4', name: 'Konsistensi Konten', type: 'benefit' },
  { id: 'C5', name: 'Kemampuan Editing', type: 'benefit' },
];

// Matriks perbandingan AHP default (diatur bersih dengan Saaty scale tanpa desimal panjang)
// Membedakan kepentingan seluruh kriteria (tidak ada angka 1 di luar diagonal utama) sesuai saran dosen
export const DEFAULT_AHP_MATRIX = [
  [1,   4,   2,   5,   3  ],   // C1
  [1/4, 1,   1/3, 2,   1/2],   // C2
  [1/2, 3,   1,   4,   2  ],   // C3
  [1/5, 1/2, 1/4, 1,   1/3],   // C4
  [1/3, 2,   1/2, 3,   1  ]    // C5
];

// Data alternatif default (Kreator asal Makassar)
export const DEFAULT_ALTERNATIVES = [
  { id: 'A1', name: 'Rijal Jamal',     values: [85, 72, 80, 75, 70] },
  { id: 'A2', name: 'Anggu Batary',    values: [70, 90, 85, 80, 60] },
  { id: 'A3', name: 'Arif Brata',      values: [90, 60, 65, 70, 95] },
  { id: 'A4', name: 'Halifah Intania', values: [65, 75, 70, 90, 55] },
  { id: 'A5', name: 'Tumming & Abu',   values: [80, 85, 90, 65, 75] },
];

// Warna untuk chart bars
export const CHART_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#7c3aed', '#6d28d9'];
export const RANK_COLORS = ['#f59e0b', '#9ca3af', '#d97706', '#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#818cf8', '#7c3aed', '#6d28d9'];
export const RADAR_COLORS = ['#6366f1', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#14b8a6'];
