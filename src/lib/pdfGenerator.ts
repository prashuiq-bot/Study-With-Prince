import { jsPDF } from 'jspdf';
import {
  EXAM_PREP_TIPS,
  LEARNING_TECHNIQUES,
  MEMORY_STRATEGIES,
  NURSING_MNEMONICS_BANK,
  REVISION_STRATEGIES,
  type HandwrittenNote,
} from '../shared/handwrittenAndTipsData.ts';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function sanitizePdfText(text: string): string {
  return text
    .replace(/→/g, '->')
    .replace(/×/g, 'x')
    .replace(/≈/g, '~')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/·/g, '|')
    .replace(/’/g, "'")
    .replace(/“|”/g, '"')
    .replace(/–|—/g, '-')
    .replace(/₀/g, '0')
    .replace(/₁/g, '1')
    .replace(/₂/g, '2')
    .replace(/₃/g, '3')
    .replace(/⁺/g, '+')
    .replace(/⁻/g, '-')
    .replace(/½/g, '1/2')
    .replace(/°/g, ' deg ')
    .replace(/[^\x09\x0A\x0D\x20-\x7E]/g, ' ');
}

function paintNotebookPage(doc: jsPDF, pageW: number, pageH: number) {
  doc.setFillColor(255, 253, 247);
  doc.rect(0, 0, pageW, pageH, 'F');

  doc.setDrawColor(219, 232, 247);
  doc.setLineWidth(0.18);
  for (let y = 26; y < pageH - 16; y += 7.5) {
    doc.line(10, y, pageW - 10, y);
  }

  doc.setDrawColor(225, 160, 160);
  doc.setLineWidth(0.3);
  doc.line(17, 16, 17, pageH - 14);
}

function ensureSpace(doc: jsPDF, y: number, needed: number, pageW: number, pageH: number): number {
  if (y + needed <= pageH - 18) return y;
  doc.addPage();
  paintNotebookPage(doc, pageW, pageH);
  return 22;
}

function addFooters(doc: jsPDF, footerTitle: string) {
  const total = doc.getNumberOfPages();
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(200, 218, 240);
    doc.setLineWidth(0.25);
    doc.line(12, pageH - 13, pageW - 12, pageH - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(92, 114, 142);
    doc.text(sanitizePdfText(footerTitle), 14, pageH - 8);
    doc.text(`Page ${i} of ${total}`, pageW - 14, pageH - 8, { align: 'right' });
  }
}

export function formatHandwrittenNoteText(note: HandwrittenNote): string {
  const lines: string[] = [
    `${note.title}`,
    `Semester ${note.semesterId} | ${note.subject} | ${note.unit}`,
    `Exam Weight: ${note.examWeight}`,
    '',
    note.summary,
    '',
    '--- STUDY NOTES ---',
  ];

  for (const sec of note.sections) {
    lines.push('', `${sec.heading} (${sec.tag})`);
    for (const pt of sec.points) {
      lines.push(`• ${pt}`);
    }
    if (sec.highlight) {
      lines.push(`Key Fact: ${sec.highlight}`);
    }
  }

  lines.push('', `--- FLOWCHART: ${note.flowchartTitle} ---`);
  note.flowchartSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. ${step.label} — ${step.detail}`);
  });

  lines.push('', `--- MNEMONIC: ${note.mnemonic.code} (${note.mnemonic.title}) ---`);
  for (const item of note.mnemonic.breakdown) {
    lines.push(`${item.letter} = ${item.meaning}`);
  }

  lines.push('', '--- CLINICAL PEARLS ---');
  note.clinicalPearls.forEach((p) => lines.push(`• ${p}`));

  lines.push('', '--- EXAM SCORING TIPS ---');
  note.examTips.forEach((t) => lines.push(`• ${t}`));

  return lines.join('\n');
}

export function downloadHandwrittenNotePdf(note: HandwrittenNote): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const contentX = 21;
  const contentW = pageW - contentX - 13;

  paintNotebookPage(doc, pageW, pageH);

  // Header Banner
  doc.setFillColor(13, 43, 82);
  doc.roundedRect(12, 10, pageW - 24, 30, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(144, 202, 249);
  doc.text('STUDY WITH PRINCE  |  B.SC. NURSING HANDWRITTEN NOTES', 18, 18);

  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(sanitizePdfText(note.title), 18, 27);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(220, 236, 255);
  doc.text(
    sanitizePdfText(`Semester ${note.semesterId}  |  ${note.subject}  |  ${note.unit}  |  ${note.examWeight}`),
    18,
    34.5
  );

  let y = 48;

  // Summary block
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(10);
  doc.setTextColor(40, 68, 104);
  const summaryLines = doc.splitTextToSize(sanitizePdfText(note.summary), contentW);
  doc.text(summaryLines, contentX, y);
  y += summaryLines.length * 5 + 6;

  // Structured sections
  for (const sec of note.sections) {
    y = ensureSpace(doc, y, 24, pageW, pageH);

    doc.setFillColor(234, 243, 255);
    doc.roundedRect(contentX - 1, y - 4.5, contentW + 2, 8.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(13, 43, 82);
    doc.text(sanitizePdfText(sec.heading), contentX + 1.5, y + 1);
    doc.setFontSize(7.5);
    doc.setTextColor(21, 101, 192);
    doc.text(sanitizePdfText(sec.tag.toUpperCase()), pageW - 15, y + 0.8, { align: 'right' });
    y += 9;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(30, 41, 59);
    for (const pt of sec.points) {
      const lines = doc.splitTextToSize(sanitizePdfText(`- ${pt}`), contentW - 2);
      y = ensureSpace(doc, y, lines.length * 4.8 + 2, pageW, pageH);
      doc.text(lines, contentX + 1.5, y);
      y += lines.length * 4.8 + 1.5;
    }

    if (sec.highlight) {
      const hlLines = doc.splitTextToSize(sanitizePdfText(`KEY FACT: ${sec.highlight}`), contentW - 8);
      const boxH = hlLines.length * 4.6 + 5;
      y = ensureSpace(doc, y, boxH + 4, pageW, pageH);
      doc.setFillColor(255, 248, 225);
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(0.3);
      doc.roundedRect(contentX, y - 1, contentW, boxH, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(120, 53, 15);
      doc.text(hlLines, contentX + 4, y + 3.5);
      y += boxH + 5;
    } else {
      y += 3;
    }
  }

  // Vector Flowchart Block
  const flowNeeded = 16 + note.flowchartSteps.length * 16;
  y = ensureSpace(doc, y, Math.min(flowNeeded, 92), pageW, pageH);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(13, 43, 82);
  doc.text(sanitizePdfText(`Flowchart: ${note.flowchartTitle}`), contentX, y);
  y += 6;

  note.flowchartSteps.forEach((step, idx) => {
    y = ensureSpace(doc, y, 16, pageW, pageH);
    const fill: [number, number, number] =
      step.tone === 'teal'
        ? [230, 247, 244]
        : step.tone === 'amber'
          ? [255, 248, 225]
          : step.tone === 'rose'
            ? [253, 236, 239]
            : [234, 243, 255];
    const stroke: [number, number, number] =
      step.tone === 'teal'
        ? [15, 118, 110]
        : step.tone === 'amber'
          ? [180, 83, 9]
          : step.tone === 'rose'
            ? [159, 18, 57]
            : [21, 101, 192];

    doc.setFillColor(fill[0], fill[1], fill[2]);
    doc.setDrawColor(stroke[0], stroke[1], stroke[2]);
    doc.setLineWidth(0.35);
    doc.roundedRect(contentX + 4, y, contentW - 8, 11.5, 2, 2, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(stroke[0], stroke[1], stroke[2]);
    doc.text(sanitizePdfText(`${idx + 1}. ${step.label}`), contentX + 8, y + 4.8);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(45, 58, 75);
    doc.text(sanitizePdfText(step.detail), contentX + 8, y + 9.2);

    y += 11.5;
    if (idx < note.flowchartSteps.length - 1) {
      const midX = contentX + contentW / 2;
      doc.setDrawColor(21, 101, 192);
      doc.setLineWidth(0.45);
      doc.line(midX, y, midX, y + 4.2);
      doc.line(midX - 1.5, y + 2.7, midX, y + 4.2);
      doc.line(midX + 1.5, y + 2.7, midX, y + 4.2);
      y += 4.5;
    }
  });
  y += 7;

  // Mnemonic Box
  const mnHeight = 12 + note.mnemonic.breakdown.length * 5.2;
  y = ensureSpace(doc, y, mnHeight + 4, pageW, pageH);
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(21, 101, 192);
  doc.setLineWidth(0.35);
  doc.roundedRect(contentX, y, contentW, mnHeight, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(13, 43, 82);
  doc.text(sanitizePdfText(`Mnemonic: ${note.mnemonic.code}  —  ${note.mnemonic.title}`), contentX + 4, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 58, 95);
  let my = y + 11.2;
  for (const b of note.mnemonic.breakdown) {
    doc.setFont('helvetica', 'bold');
    doc.text(sanitizePdfText(`${b.letter}`), contentX + 5, my);
    doc.setFont('helvetica', 'normal');
    doc.text(sanitizePdfText(`- ${b.meaning}`), contentX + 10, my);
    my += 5;
  }
  y += mnHeight + 6;

  // Clinical Pearls & Exam Tips
  y = ensureSpace(doc, y, 28, pageW, pageH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(13, 43, 82);
  doc.text('Clinical Pearls', contentX, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  for (const pearl of note.clinicalPearls) {
    const lines = doc.splitTextToSize(sanitizePdfText(`- ${pearl}`), contentW - 2);
    y = ensureSpace(doc, y, lines.length * 4.6 + 2, pageW, pageH);
    doc.text(lines, contentX + 1.5, y);
    y += lines.length * 4.6 + 1.2;
  }

  y += 4;
  y = ensureSpace(doc, y, 20, pageW, pageH);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(13, 43, 82);
  doc.text('University Exam Tips', contentX, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  for (const tip of note.examTips) {
    const lines = doc.splitTextToSize(sanitizePdfText(`- ${tip}`), contentW - 2);
    y = ensureSpace(doc, y, lines.length * 4.6 + 2, pageW, pageH);
    doc.text(lines, contentX + 1.5, y);
    y += lines.length * 4.6 + 1.2;
  }

  addFooters(doc, `Study With Prince  |  ${note.subject}  |  For B.Sc. Nursing Exam Preparation`);

  const fileName = `swp-${slugify(note.title)}.pdf`;
  doc.save(fileName);
  return fileName;
}

export function downloadStudyTipsPdf(): string {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const x = 16;
  const w = pageW - 32;

  paintNotebookPage(doc, pageW, pageH);

  doc.setFillColor(13, 43, 82);
  doc.roundedRect(12, 10, pageW - 24, 26, 3, 3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(144, 202, 249);
  doc.text('STUDY WITH PRINCE  |  EXAM SUCCESS BLUEPRINT', 18, 18);
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text('B.Sc. Nursing Study Tips & Revision Guide', 18, 27.5);

  let y = 44;

  const groups = [
    { title: '1. Proven Learning Techniques', items: LEARNING_TECHNIQUES },
    { title: '2. Memory Improvement Strategies', items: MEMORY_STRATEGIES },
    { title: '3. High-Score Revision Plan', items: REVISION_STRATEGIES },
    { title: '4. University Exam & Viva Blueprint', items: EXAM_PREP_TIPS },
  ];

  for (const grp of groups) {
    y = ensureSpace(doc, y, 22, pageW, pageH);
    doc.setFillColor(234, 243, 255);
    doc.roundedRect(x - 1, y - 4, w + 2, 8.5, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(13, 43, 82);
    doc.text(sanitizePdfText(grp.title), x + 2, y + 1.5);
    y += 9;

    for (const item of grp.items) {
      y = ensureSpace(doc, y, 24, pageW, pageH);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(21, 101, 192);
      doc.text(sanitizePdfText(item.title), x + 1, y);
      y += 4.5;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.8);
      doc.setTextColor(71, 85, 105);
      const tagLines = doc.splitTextToSize(sanitizePdfText(item.tagline), w - 4);
      doc.text(tagLines, x + 1, y);
      y += tagLines.length * 4.2 + 1;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(30, 41, 59);
      for (const s of item.howToSteps) {
        const sLines = doc.splitTextToSize(sanitizePdfText(`- ${s}`), w - 6);
        y = ensureSpace(doc, y, sLines.length * 4.2 + 1, pageW, pageH);
        doc.text(sLines, x + 3, y);
        y += sLines.length * 4.2 + 0.8;
      }
      y += 3;
    }
  }

  // Mnemonics page
  y = ensureSpace(doc, y, 50, pageW, pageH);
  doc.setFillColor(234, 243, 255);
  doc.roundedRect(x - 1, y - 4, w + 2, 8.5, 1.5, 1.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(13, 43, 82);
  doc.text('5. High-Yield Nursing Mnemonics Bank', x + 2, y + 1.5);
  y += 10;

  for (const mn of NURSING_MNEMONICS_BANK) {
    const needed = 8 + mn.items.length * 4.2;
    y = ensureSpace(doc, y, needed + 3, pageW, pageH);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(21, 101, 192);
    doc.text(sanitizePdfText(`${mn.code}  —  ${mn.topic} (${mn.subject})`), x + 1, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    for (const row of mn.items) {
      doc.text(sanitizePdfText(`  ${row.letter} : ${row.text}`), x + 2, y);
      y += 4.1;
    }
    y += 2.5;
  }

  addFooters(doc, 'Study With Prince  |  B.Sc. Nursing Study Tips & Revision Guide');
  const fileName = 'swp-study-tips-exam-guide.pdf';
  doc.save(fileName);
  return fileName;
}
