import { jsPDF } from 'jspdf';

export function downloadDevotionalPdf(sermon) {
  if (!sermon.ai_summary?.trim()) throw new Error('No hay devocional para descargar');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const width = pdf.internal.pageSize.getWidth();
  const left = 22;
  const maxWidth = width - left * 2;
  let y = 0;
  const safe = value => String(value || '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2022/g, '-');
  const header = () => {
    pdf.setFillColor(244, 241, 233);
    pdf.rect(0, 0, width, 32, 'F');
    pdf.setTextColor(67, 78, 65);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(11);
    pdf.text('NACIÓN DE FE MICHIGAN', left, 16);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.text('RESUMEN DEVOCIONAL', left, 23);
    pdf.setDrawColor(188, 194, 177);
    pdf.line(left, 32, width - left, 32);
    y = 43;
  };
  const nextLine = (height = 6) => {
    if (y + height > 274) { pdf.addPage(); header(); }
  };
  const addText = (value, { size = 10, bold = false, color = [44, 51, 48], gap = 4 } = {}) => {
    const text = safe(value).trim();
    if (!text) return;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    for (const line of pdf.splitTextToSize(text, maxWidth)) {
      nextLine(size >= 16 ? 9 : 6);
      pdf.text(line, left, y);
      y += size >= 16 ? 9 : 6;
    }
    y += gap;
  };
  header();
  addText(sermon.title, { size: 20, bold: true, color: [35, 43, 50], gap: 4 });
  addText([sermon.speaker, sermon.series, sermon.date].filter(Boolean).join(' · '), { size: 9, color: [98, 105, 97], gap: 8 });
  const html = (sermon.ai_summary || '').replace(/^```html\s*/i, '').replace(/```\s*$/i, '').trim();
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  const blocks = [...body.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,blockquote')].filter(el => !el.closest('blockquote p') && !(el.tagName === 'P' && el.closest('blockquote')));
  if (!blocks.length) addText(body.textContent || html);
  else blocks.forEach(el => {
    if (/^H[1-6]$/.test(el.tagName)) addText(el.textContent, { size: 13, bold: true, color: [67, 78, 65], gap: 3 });
    else addText(`${el.tagName === 'LI' ? '• ' : ''}${el.textContent}`, { gap: el.tagName === 'LI' ? 1 : 4 });
  });
  if (sermon.key_takeaways?.length) {
    y += 5;
    addText('PUNTOS DE ACCIÓN', { size: 13, bold: true, color: [67, 78, 65] });
    sermon.key_takeaways.forEach((point, index) => addText(`${index + 1}. ${point}`, { gap: 2 }));
  }
  const pages = pdf.getNumberOfPages();
  for (let page = 1; page <= pages; page++) {
    pdf.setPage(page);
    pdf.setDrawColor(188, 194, 177);
    pdf.line(left, 283, width - left, 283);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(98, 105, 97);
    pdf.text('Nación de Fe Michigan · Awaken Apostolic Network', left, 289);
    pdf.text(`${page} / ${pages}`, width - left, 289, { align: 'right' });
  }
  pdf.save(`devocional-${sermon.id}.pdf`);
}