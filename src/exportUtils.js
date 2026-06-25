// ============================================================
// EXPORT UTILITIES — PDF, Excel, CSV
// ============================================================

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

// Helper: format angka 4 digit
const fmt = (n) => {
  if (n === undefined || n === null || isNaN(n)) return '0.0000';
  return Number(n).toFixed(4);
};

const fmtPct = (n) => {
  if (n === undefined || n === null || isNaN(n)) return '0.00%';
  return (Number(n) * 100).toFixed(2) + '%';
};

// ============================================================
// EXPORT PDF
// ============================================================
export function exportToPDF({
  criteria, alternatives, ahpMatrix, normalizedMatrix,
  columnSums, weights, lambdaMax, CI, RI, CR, isConsistent,
  columnExtremes, sawNormalized, sawWeighted, viValues, ranking
}) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 15;

  // Helper: tambah halaman baru jika mendekati batas
  const checkPage = (needed = 30) => {
    if (y + needed > 280) {
      doc.addPage();
      y = 15;
    }
  };

  // ---- HEADER ----
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SPK Pemilihan Content Creator Media Kampus', pageWidth / 2, y, { align: 'center' });
  y += 7;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Metode: SAW (Simple Additive Weighting) & AHP (Analytical Hierarchy Process)', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(8);
  doc.setTextColor(120);
  doc.text(`Diekspor pada: ${new Date().toLocaleString('id-ID')}`, pageWidth / 2, y, { align: 'center' });
  doc.setTextColor(0);
  y += 4;

  // Garis pemisah
  doc.setDrawColor(99, 102, 241);
  doc.setLineWidth(0.5);
  doc.line(14, y, pageWidth - 14, y);
  y += 8;

  // ======== BAGIAN 1: AHP ========
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('1. Analytical Hierarchy Process (AHP)', 14, y);
  y += 8;

  // 1a. Daftar Kriteria
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('1.1 Daftar Kriteria', 14, y);
  y += 2;

  autoTable(doc, {
    startY: y,
    head: [['No', 'Kode', 'Nama Kriteria', 'Tipe']],
    body: criteria.map((c, i) => [i + 1, c.id, c.name, c.type === 'benefit' ? 'Benefit (↑)' : 'Cost (↓)']),
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2 },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1b. Matriks Perbandingan Berpasangan
  checkPage(50);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('1.2 Matriks Perbandingan Berpasangan', 14, y);
  y += 2;

  const matrixHead = ['Kriteria', ...criteria.map(c => c.id)];
  const matrixBody = criteria.map((c, i) =>
    [c.id, ...ahpMatrix[i].map(v => {
      if (v >= 1) return v === Math.round(v) ? String(v) : v.toFixed(2);
      const inv = 1 / v;
      if (Math.abs(inv - Math.round(inv)) < 0.01) return `1/${Math.round(inv)}`;
      return v.toFixed(4);
    })]
  );

  autoTable(doc, {
    startY: y,
    head: [matrixHead],
    body: matrixBody,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], fontSize: 7, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.5, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1c. Matriks Normalisasi
  checkPage(50);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('1.3 Matriks Normalisasi AHP', 14, y);
  y += 2;

  const normHead = ['Kriteria', ...criteria.map(c => c.id)];
  const normBody = criteria.map((c, i) =>
    [c.id, ...normalizedMatrix[i].map(v => fmt(v))]
  );
  normBody.push(['Σ Kolom', ...columnSums.map(s => fmt(s))]);

  autoTable(doc, {
    startY: y,
    head: [normHead],
    body: normBody,
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], fontSize: 7, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.5, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1d. Bobot (Priority Vector)
  checkPage(40);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('1.4 Priority Vector (Bobot Kriteria)', 14, y);
  y += 2;

  autoTable(doc, {
    startY: y,
    head: [['Kriteria', 'Nama', 'Bobot (Wi)', 'Persentase']],
    body: criteria.map((c, i) => [c.id, c.name, fmt(weights[i]), fmtPct(weights[i])]),
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2 },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 1e. Uji Konsistensi
  checkPage(30);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('1.5 Uji Konsistensi', 14, y);
  y += 2;

  autoTable(doc, {
    startY: y,
    head: [['Parameter', 'Nilai']],
    body: [
      ['λmax', fmt(lambdaMax)],
      ['CI (Consistency Index)', fmt(CI)],
      ['RI (Random Index, n=' + criteria.length + ')', fmt(RI)],
      ['CR (Consistency Ratio)', fmt(CR)],
      ['Status', isConsistent ? '✓ KONSISTEN (CR < 0.10)' : '✗ TIDAK KONSISTEN (CR ≥ 0.10)'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2 },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 10;

  // ======== BAGIAN 2: SAW ========
  checkPage(20);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('2. Simple Additive Weighting (SAW)', 14, y);
  y += 8;

  // 2a. Matriks Keputusan Awal
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('2.1 Matriks Keputusan Awal', 14, y);
  y += 2;

  const decHead = ['Alternatif', ...criteria.map(c => `${c.id} (${c.type === 'benefit' ? '↑' : '↓'})`)];
  const decBody = alternatives.map(alt => [alt.name, ...alt.values.map(v => String(v))]);
  decBody.push([
    criteria.every(c => c.type === 'benefit') ? 'Max' : 'Max/Min',
    ...columnExtremes.map((ext, j) => criteria[j]?.type === 'cost' ? `min=${ext.min}` : `max=${ext.max}`)
  ]);

  autoTable(doc, {
    startY: y,
    head: [decHead],
    body: decBody,
    theme: 'grid',
    headStyles: { fillColor: [139, 92, 246], fontSize: 7, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.5, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 2b. Matriks Normalisasi SAW
  checkPage(50);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('2.2 Matriks Normalisasi SAW (r_ij)', 14, y);
  y += 2;

  const sawNormHead = ['Alternatif', ...criteria.map(c => c.id)];
  const sawNormBody = alternatives.map((alt, i) =>
    [alt.name, ...sawNormalized[i].map(v => fmt(v))]
  );

  autoTable(doc, {
    startY: y,
    head: [sawNormHead],
    body: sawNormBody,
    theme: 'grid',
    headStyles: { fillColor: [139, 92, 246], fontSize: 7, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.5, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 6;

  // 2c. Matriks Weighted
  checkPage(50);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('2.3 Matriks Nilai Weighted (r_ij × Wi)', 14, y);
  y += 2;

  const wHead = ['Alternatif', ...criteria.map(c => c.id), 'Vi'];
  const wBody = alternatives.map((alt, i) =>
    [alt.name, ...sawWeighted[i].map(v => fmt(v)), fmt(viValues[i])]
  );

  autoTable(doc, {
    startY: y,
    head: [wHead],
    body: wBody,
    theme: 'grid',
    headStyles: { fillColor: [139, 92, 246], fontSize: 7, halign: 'center' },
    styles: { fontSize: 7, cellPadding: 1.5, halign: 'center' },
    columnStyles: { 0: { halign: 'left', fontStyle: 'bold' } },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 10;

  // ======== BAGIAN 3: RANKING ========
  checkPage(20);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('3. Hasil Ranking Akhir', 14, y);
  y += 8;

  const maxVi = ranking[0]?.vi || 1;

  autoTable(doc, {
    startY: y,
    head: [['Rank', 'Nama', 'Nilai Vi', 'Persentase', 'Keterangan']],
    body: ranking.map(r => [
      `#${r.rank}`,
      r.name,
      fmt(r.vi),
      ((r.vi / maxVi) * 100).toFixed(2) + '%',
      r.rank === 1 ? '🏆 TERBAIK' : r.rank === 2 ? '🥈 Runner-up' : r.rank === 3 ? '🥉 Posisi 3' : ''
    ]),
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11], textColor: [0, 0, 0], fontSize: 8 },
    styles: { fontSize: 8, cellPadding: 2.5 },
    margin: { left: 14, right: 14 },
  });
  y = doc.lastAutoTable.finalY + 8;

  // Kesimpulan
  checkPage(30);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Kesimpulan:', 14, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  if (ranking.length >= 3) {
    const conclusion = `Berdasarkan analisis menggunakan metode SAW dengan bobot kriteria dari AHP, ${ranking[0].name} merupakan content creator terbaik dengan nilai preferensi ${fmt(ranking[0].vi)}. Diikuti oleh ${ranking[1].name} (Vi: ${fmt(ranking[1].vi)}) dan ${ranking[2].name} (Vi: ${fmt(ranking[2].vi)}). Status konsistensi: CR = ${fmt(CR)} — ${isConsistent ? 'Konsisten' : 'Tidak Konsisten'}.`;
    const lines = doc.splitTextToSize(conclusion, pageWidth - 28);
    doc.text(lines, 14, y);
  }

  // Footer setiap halaman
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text(
      `SPK Pemilihan Content Creator Media Kampus — Metode SAW & AHP | Halaman ${i} / ${totalPages}`,
      pageWidth / 2, 292, { align: 'center' }
    );
    doc.setTextColor(0);
  }

  doc.save('Hasil_SPK_Content_Creator.pdf');
}

// ============================================================
// EXPORT EXCEL
// ============================================================
export function exportToExcel({
  criteria, alternatives, ahpMatrix, normalizedMatrix,
  columnSums, weights, lambdaMax, CI, RI, CR, isConsistent,
  columnExtremes, sawNormalized, sawWeighted, viValues, ranking
}) {
  const wb = XLSX.utils.book_new();

  // --- Sheet 1: Ranking ---
  const maxVi = ranking[0]?.vi || 1;
  const rankingData = ranking.map(r => ({
    'Rank': r.rank,
    'Nama': r.name,
    'Nilai Vi': Number(fmt(r.vi)),
    'Persentase (%)': Number(((r.vi / maxVi) * 100).toFixed(2)),
    'Keterangan': r.rank === 1 ? 'TERBAIK' : r.rank === 2 ? 'Runner-up' : r.rank === 3 ? 'Posisi 3' : '',
  }));
  const wsRanking = XLSX.utils.json_to_sheet(rankingData);
  wsRanking['!cols'] = [{ wch: 6 }, { wch: 20 }, { wch: 12 }, { wch: 14 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsRanking, 'Ranking');

  // --- Sheet 2: Bobot AHP ---
  const bobotData = criteria.map((c, i) => ({
    'Kode': c.id,
    'Nama Kriteria': c.name,
    'Tipe': c.type === 'benefit' ? 'Benefit' : 'Cost',
    'Bobot (Wi)': Number(fmt(weights[i])),
    'Persentase (%)': Number((weights[i] * 100).toFixed(2)),
  }));
  const wsBobotHeader = [
    ['Uji Konsistensi AHP'],
    ['λmax', Number(fmt(lambdaMax))],
    ['CI', Number(fmt(CI))],
    ['RI', Number(fmt(RI))],
    ['CR', Number(fmt(CR))],
    ['Status', isConsistent ? 'KONSISTEN' : 'TIDAK KONSISTEN'],
    [],
    ['Bobot Kriteria'],
  ];
  const wsBobot = XLSX.utils.aoa_to_sheet(wsBobotHeader);
  XLSX.utils.sheet_add_json(wsBobot, bobotData, { origin: 'A9' });
  wsBobot['!cols'] = [{ wch: 16 }, { wch: 22 }, { wch: 10 }, { wch: 12 }, { wch: 14 }];
  XLSX.utils.book_append_sheet(wb, wsBobot, 'Bobot AHP');

  // --- Sheet 3: Matriks AHP ---
  const matrixHeader = ['Kriteria', ...criteria.map(c => c.id)];
  const matrixRows = criteria.map((c, i) =>
    [c.id, ...ahpMatrix[i].map(v => Number(v.toFixed(4)))]
  );
  const wsMatrix = XLSX.utils.aoa_to_sheet([matrixHeader, ...matrixRows]);
  wsMatrix['!cols'] = matrixHeader.map(() => ({ wch: 12 }));
  XLSX.utils.book_append_sheet(wb, wsMatrix, 'Matriks AHP');

  // --- Sheet 4: Normalisasi AHP ---
  const normHeader = ['Kriteria', ...criteria.map(c => c.id)];
  const normRows = criteria.map((c, i) =>
    [c.id, ...normalizedMatrix[i].map(v => Number(fmt(v)))]
  );
  normRows.push(['Σ Kolom', ...columnSums.map(s => Number(fmt(s)))]);
  const wsNorm = XLSX.utils.aoa_to_sheet([normHeader, ...normRows]);
  wsNorm['!cols'] = normHeader.map(() => ({ wch: 12 }));
  XLSX.utils.book_append_sheet(wb, wsNorm, 'Normalisasi AHP');

  // --- Sheet 5: Data Alternatif ---
  const altData = alternatives.map(alt => {
    const row = { 'Nama': alt.name };
    criteria.forEach((c, j) => {
      row[`${c.id} - ${c.name}`] = alt.values[j];
    });
    return row;
  });
  const wsAlt = XLSX.utils.json_to_sheet(altData);
  wsAlt['!cols'] = [{ wch: 20 }, ...criteria.map(() => ({ wch: 18 }))];
  XLSX.utils.book_append_sheet(wb, wsAlt, 'Data Alternatif');

  // --- Sheet 6: Normalisasi SAW ---
  const sawNormHeader = ['Alternatif', ...criteria.map(c => c.id)];
  const sawNormRows = alternatives.map((alt, i) =>
    [alt.name, ...sawNormalized[i].map(v => Number(fmt(v)))]
  );
  const wsSawNorm = XLSX.utils.aoa_to_sheet([sawNormHeader, ...sawNormRows]);
  wsSawNorm['!cols'] = sawNormHeader.map(() => ({ wch: 14 }));
  XLSX.utils.book_append_sheet(wb, wsSawNorm, 'Normalisasi SAW');

  // --- Sheet 7: Weighted SAW ---
  const wHeader = ['Alternatif', ...criteria.map(c => c.id), 'Vi'];
  const wRows = alternatives.map((alt, i) =>
    [alt.name, ...sawWeighted[i].map(v => Number(fmt(v))), Number(fmt(viValues[i]))]
  );
  const wsWeighted = XLSX.utils.aoa_to_sheet([wHeader, ...wRows]);
  wsWeighted['!cols'] = wHeader.map(() => ({ wch: 14 }));
  XLSX.utils.book_append_sheet(wb, wsWeighted, 'Weighted SAW');

  // Save
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([wbout], { type: 'application/octet-stream' }), 'Hasil_SPK_Content_Creator.xlsx');
}

// ============================================================
// EXPORT CSV
// ============================================================
export function exportToCSV({ criteria, alternatives, weights, viValues, ranking }) {
  const rows = [];

  // Header
  rows.push('=== HASIL SPK PEMILIHAN CONTENT CREATOR MEDIA KAMPUS ===');
  rows.push(`Diekspor: ${new Date().toLocaleString('id-ID')}`);
  rows.push('');

  // Bobot
  rows.push('--- BOBOT KRITERIA (AHP) ---');
  rows.push(['Kode', 'Nama', 'Tipe', 'Bobot'].join(','));
  criteria.forEach((c, i) => {
    rows.push([c.id, `"${c.name}"`, c.type, fmt(weights[i])].join(','));
  });
  rows.push('');

  // Data Alternatif
  rows.push('--- DATA ALTERNATIF ---');
  rows.push(['Nama', ...criteria.map(c => `"${c.id} - ${c.name}"`)].join(','));
  alternatives.forEach(alt => {
    rows.push([`"${alt.name}"`, ...alt.values].join(','));
  });
  rows.push('');

  // Ranking
  rows.push('--- RANKING AKHIR ---');
  rows.push(['Rank', 'Nama', 'Nilai Vi'].join(','));
  ranking.forEach(r => {
    rows.push([r.rank, `"${r.name}"`, fmt(r.vi)].join(','));
  });

  const csvContent = rows.join('\n');
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' });
  saveAs(blob, 'Hasil_SPK_Content_Creator.csv');
}
