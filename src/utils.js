import { SAATY_OPTIONS } from './constants';

// ============================================================
// FUNGSI UTILITAS — Format angka
// ============================================================

// Format angka desimal maks 4 digit
export const fmt = (n) => {
  if (n === undefined || n === null || isNaN(n)) return '0.0000';
  return Number(n).toFixed(4);
};

// Format angka untuk tampilan singkat (2 digit)
export const fmtShort = (n) => {
  if (n === undefined || n === null || isNaN(n)) return '0.00';
  return Number(n).toFixed(2);
};

// Format nilai Saaty menjadi label yang readable (misal 0.333... → "1/3")
export const formatSaatyValue = (val) => {
  for (const opt of SAATY_OPTIONS) {
    if (Math.abs(opt.value - val) < 0.001) return opt.label;
  }
  return val.toFixed(4);
};

// Cari nilai Saaty terdekat dari value numerik
export const findClosestSaaty = (val) => {
  let closest = SAATY_OPTIONS[0];
  let minDiff = Infinity;
  for (const opt of SAATY_OPTIONS) {
    const diff = Math.abs(opt.value - val);
    if (diff < minDiff) {
      minDiff = diff;
      closest = opt;
    }
  }
  return closest.value;
};

// ============================================================
// LOCAL STORAGE — Simpan dan muat data otomatis
// ============================================================
export const STORAGE_KEY = 'spk-content-creator-data';

// Muat data dari localStorage (return null jika tidak ada)
export const loadFromStorage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch (e) {
    console.warn('Gagal memuat data dari localStorage:', e);
    return null;
  }
};

// Simpan data ke localStorage
export const saveToStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn('Gagal menyimpan data ke localStorage:', e);
  }
};
